// Automod: linkszűrő (idegen Discord meghívók), csúnya szó szűrő, gyanús új fiókok jelzése.
// Mind a vezérlőpulton kapcsolható (Automod oldal), a változás újraindítás nélkül életbe lép.
const {
  ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder, Events, GatewayIntentBits, MessageFlags, PermissionFlagsBits,
} = require('discord.js');
const settings = require('../../settings');
const config = require('../config');
const { sendLog } = require('../utils');
const { readJson, writeJson } = require('../store');
const { translator } = require('../i18n');
const { notify } = require('../notify');

const tr = translator({
  hu: {
    linkGone: '🔗 {user}, idegen szerver meghívóját csak a partner csatornában lehet küldeni. / Server invites are only allowed in the partner channel.',
    scamGone: '🎣 {user} üzenetét töröltem: átverős (adathalász) linket tartalmazott. Ne kattints ilyenre! / Removed a scam link. Never click these!',
    scamDm: '🎣 A(z) **{guild}** szerveren töröltem az üzenetedet, mert átverős linket tartalmazott. Ha nem te küldted, **valaki belépett a fiókodba**: azonnal változtass jelszót, és kapcsold be a kétlépcsős azonosítást.\n\n🎣 Your message on **{guild}** was removed because it had a scam link. If you did not send it, **your account was hacked**: change your password now and turn on 2FA.',
    logScam: '🎣 Automod: átverős link',
    mentionGone: '📣 {user}, egyszerre túl sok embert pingeltél meg. / Too many mentions at once.',
    capsGone: '🔠 {user}, kérlek ne írj csupa nagybetűvel. / Please do not write in all caps.',
    emojiGone: '😵 {user}, túl sok emoji volt az üzenetben. / Too many emojis in one message.',
    dupGone: '🔁 {user}, ne küldd el ugyanazt többször. / Please do not repeat the same message.',
    logSpam: '🧹 Automod: spam ({kind})',
    warnScam: 'Átverős link (automod)',
    warnMention: 'Tömeges említés (automod)',
    warnDup: 'Ismételt üzenet, spam (automod)',
    wordGone: '🧹 {user}, ez a szó itt nem engedélyezett. / That word is not allowed here.',
    logLink: '🔗 Automod: meghívó törölve',
    logWord: '🧹 Automod: csúnya szó törölve',
    logBody: '**Tag:** <@{user}>\n**Csatorna:** <#{channel}>\n**Üzenet:** {text}',
    warnLink: 'Idegen szerver meghívója (automod)',
    warnWord: 'Csúnya szó (automod)',
    newTitle: '🕵️ Gyanús új fiók',
    newBody: '<@{user}> (**{name}**) most lépett be.\nA fiók **{age}** ({created}).',
    newTimeout: '\n🔇 A bot {hours} órára némította, amíg át nem nézed.',
    ok: 'Rendben', kick: 'Kirúgás', ban: 'Kitiltás',
    handledOk: '✅ {mod} rendben találta.', handledKick: '👢 {mod} kirúgta.', handledBan: '🔨 {mod} kitiltotta.',
    noPerm: 'Ehhez moderátori jog kell.', gone: 'Ő már nincs a szerveren.', failed: 'Nem sikerült (a bot rangja túl alacsony?).',
    ageHours: '{n} órás', ageDays: '{n} napos',
  },
  en: {
    linkGone: '🔗 {user}, server invites are only allowed in the partner channel.',
    scamGone: '🎣 Removed a message from {user}: it had a scam (phishing) link. Never click these!',
    scamDm: '🎣 Your message on **{guild}** was removed because it had a scam link. If you did not send it, **your account was hacked**: change your password now and turn on 2FA.',
    logScam: '🎣 Automod: scam link',
    mentionGone: '📣 {user}, too many mentions at once.',
    capsGone: '🔠 {user}, please do not write in all caps.',
    emojiGone: '😵 {user}, too many emojis in one message.',
    dupGone: '🔁 {user}, please do not repeat the same message.',
    logSpam: '🧹 Automod: spam ({kind})',
    warnScam: 'Scam link (automod)',
    warnMention: 'Mass mention (automod)',
    warnDup: 'Repeated messages, spam (automod)',
    wordGone: '🧹 {user}, that word is not allowed here.',
    logLink: '🔗 Automod: invite deleted',
    logWord: '🧹 Automod: bad word deleted',
    logBody: '**Member:** <@{user}>\n**Channel:** <#{channel}>\n**Message:** {text}',
    warnLink: 'Invite to another server (automod)',
    warnWord: 'Bad word (automod)',
    newTitle: '🕵️ Suspicious new account',
    newBody: '<@{user}> (**{name}**) just joined.\nThe account is **{age}** old ({created}).',
    newTimeout: '\n🔇 The bot timed them out for {hours} hours until you review it.',
    ok: 'Fine', kick: 'Kick', ban: 'Ban',
    handledOk: '✅ {mod} marked it fine.', handledKick: '👢 {mod} kicked them.', handledBan: '🔨 {mod} banned them.',
    noPerm: 'You need moderator permission for this.', gone: 'They are no longer on the server.', failed: 'That did not work (is the bot role too low?).',
    ageHours: '{n} hours', ageDays: '{n} days',
  },
});

const cfg = () => settings.automod ?? {};
const linkCfg = () => cfg().links ?? {};
const wordCfg = () => cfg().words ?? {};
const newCfg = () => cfg().newAccounts ?? {};

// Ha a fejlesztői oldalon nincs bekapcsolva a MESSAGE CONTENT INTENT, a bot egyszer újraindul nélküle.
const FALLBACK_FILE = 'intent-fallback';
const contentBlocked = () => readJson(FALLBACK_FILE, {}).noContent === true;

// ===== Napló a vezérlőpulthoz =====
const HITS_FILE = 'automod';
function remember(type, userId, extra = {}) {
  const data = readJson(HITS_FILE, { hits: [] });
  data.hits.push({ time: Date.now(), type, userId, ...extra });
  if (data.hits.length > 500) data.hits = data.hits.slice(-500);
  writeJson(HITS_FILE, data);
}
const hits = () => readJson(HITS_FILE, { hits: [] }).hits;

// ===== Kivételek =====
function exempt(member) {
  if (!member) return true;
  if (member.guild.ownerId === member.id) return true;
  if (member.permissions?.has?.(PermissionFlagsBits.ManageMessages)) return true;
  if ((settings.ownerRoleIds ?? []).some((id) => member.roles?.cache?.has(id))) return true;
  return (settings.security?.whitelist ?? []).includes(member.id);
}

async function shortNotice(channel, text) {
  const note = await channel.send({ content: text, allowedMentions: { parse: ['users'] } }).catch(() => null);
  if (note) setTimeout(() => note.delete().catch(() => {}), 8000).unref?.();
}

async function maybeWarn(message, reason, enabled) {
  if (!enabled || !message.member) return;
  const moderation = require('./moderation');
  await moderation.applyWarning(message.guild, message.member, null, reason).catch((error) => console.error('Automod figyelmeztetés:', error.message));
}

// ===== Linkszűrő =====
const INVITE_RE = /(?:discord(?:app)?\.com\/invite|discord\.gg|dsc\.gg|discord\.me|discord\.io)\/([\w-]{2,32})/gi;
const ownInviteCache = new Map(); // kód → saját szerveré-e

function linkAllowedHere(channel) {
  const allowed = new Set([...(linkCfg().allowedChannelIds ?? []), settings.partners?.channelId, settings.partners?.forumChannelId, settings.partners?.reviewChannelId].filter(Boolean).map(String));
  return allowed.has(channel.id) || (channel.parentId && allowed.has(channel.parentId));
}

async function isOwnInvite(client, code) {
  if (ownInviteCache.has(code)) return ownInviteCache.get(code);
  const invite = await client.fetchInvite(code).catch(() => null);
  const own = invite?.guild?.id === config.guildId;
  ownInviteCache.set(code, own);
  if (ownInviteCache.size > 500) ownInviteCache.delete(ownInviteCache.keys().next().value);
  return own;
}

async function checkLinks(message) {
  if (linkCfg().enabled === false || linkAllowedHere(message.channel)) return false;
  const codes = [...message.content.matchAll(INVITE_RE)].map((m) => m[1]);
  if (!codes.length) return false;
  if (linkCfg().allowOwnInvites !== false) {
    const own = await Promise.all(codes.map((code) => isOwnInvite(message.client, code)));
    if (own.every(Boolean)) return false;
  }
  await message.delete().catch(() => {});
  await shortNotice(message.channel, tr.server('linkGone', { user: `<@${message.author.id}>` }));
  remember('link', message.author.id, { channelId: message.channel.id, text: message.content.slice(0, 200) });
  await sendLog(message.guild, { title: tr.server('logLink'), description: tr.server('logBody', { user: message.author.id, channel: message.channel.id, text: message.content.slice(0, 900) }), color: settings.warningColor });
  await maybeWarn(message, tr.server('warnLink'), linkCfg().warn === true);
  return true;
}

// ===== Csúnya szó szűrő =====
// Ékezet nélkül, kisbetűvel, a "leet" írásmódot (k4rv4, sz@r) is felismeri.
const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', '@': 'a', $: 's', '!': 'i' };
const normalize = (text) => String(text).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[013457@$!]/g, (c) => LEET[c] ?? c);

// Ezek a szavak ártatlanok, akkor is, ha egy tiltott szóval kezdődnek (pl. "fasza" = jó, "basszus").
const SAFE_PREFIXES = ['fasza', 'basszus', 'pinata', 'pinacol'];

let wordCache = { key: '', exact: new Set(), prefix: [], part: [] };
function wordLists() {
  const list = wordCfg().list ?? [];
  const key = list.join('|');
  if (wordCache.key !== key) {
    const words = [...new Set(list.map(normalize).map((w) => w.replace(/[^a-z]/g, '')).filter(Boolean))];
    // 3 betűig csak egész szó, 4 betűnél szó eleje (faszfej), 5-től szórész is (kibaszott, kurvajó).
    wordCache = {
      key,
      exact: new Set(words.filter((w) => w.length <= 3)),
      prefix: words.filter((w) => w.length === 4),
      part: words.filter((w) => w.length >= 5),
    };
  }
  return wordCache;
}

// A nyújtott betűk összevonása (kuuurva → kurva, fasssz → fasz), de a magyar dupla mássalhangzó marad (basszus).
const squeeze = (token) => token.replace(/([aeiou])\1+/g, '$1').replace(/([^aeiou])\1{2,}/g, '$1');

function findBadWord(text) {
  const { exact, prefix, part } = wordLists();
  const tokens = normalize(text).split(/[^a-z]+/).filter(Boolean);
  for (const raw of tokens) {
    for (const token of new Set([raw, squeeze(raw)])) {
      if (SAFE_PREFIXES.some((safe) => token.startsWith(safe))) continue;
      if (exact.has(token)) return token;
      const hit = prefix.find((word) => token.startsWith(word)) ?? part.find((word) => token.includes(word));
      if (hit) return hit;
    }
  }
  return null;
}

async function checkWords(message) {
  if (wordCfg().enabled === false) return false;
  const word = findBadWord(message.content);
  if (!word) return false;
  await message.delete().catch(() => {});
  await shortNotice(message.channel, tr.server('wordGone', { user: `<@${message.author.id}>` }));
  remember('word', message.author.id, { channelId: message.channel.id, text: word });
  await sendLog(message.guild, { title: tr.server('logWord'), description: tr.server('logBody', { user: message.author.id, channel: message.channel.id, text: `||${message.content.slice(0, 900)}||` }), color: settings.warningColor });
  await maybeWarn(message, tr.server('warnWord'), wordCfg().warn !== false);
  return true;
}

// ===== Átverős (adathalász) linkek =====
const scamCfg = () => cfg().scam ?? {};
// Az igazi oldalak: ezekre nem szól.
const OFFICIAL = [
  'discord.com', 'discord.gg', 'discordapp.com', 'discordapp.net', 'discord.media', 'discord.new', 'discord.gift', 'discordstatus.com', 'dis.gd',
  'steampowered.com', 'steamcommunity.com', 'steamstatic.com', 'steamgames.com', 'steam.tv', 'steamchina.com',
  // Ismert, megbízható Discordos oldalak (szerverlisták, botok)
  'discords.com', 'disboard.org', 'top.gg', 'discordbotlist.com', 'discord.me', 'discordlist.gg', 'discadia.com', 'dyno.gg', 'mee6.xyz', 'carl.gg', 'discordservers.com', 'discord.st',
  'epicgames.com', 'roblox.com', 'twitch.tv', 'youtube.com', 'youtu.be', 'tiktok.com', 'instagram.com', 'x.com', 'twitter.com',
];
// Ismert csaló minták a domain nevében (pl. dlscord, disc0rd, steamcommunlty).
const BAIT_WORDS = ['discord', 'nitro', 'steam', 'gift', 'airdrop', 'skins', 'cs2', 'csgo', 'robux'];
const LOOKALIKE = /(d[il1!|][sz5]c[o0][rг]d|d[il1]scorcl|disc[o0]rd-?(app|gift|nitro)|dlscord|disoord|discrod|dicsord|steam(c[o0]mmun[il1]ty|communiity|commnunity|powered)|stearn|stean|ste[a4]m-?(gift|trade|offer)|free-?nitro|nitro-?(gift|free|drop))/i;
const SCAM_TEXT = /(free\s*(discord\s*)?nitro|nitro\s*(for\s*)?free|ingyen(es)?\s*nitro|steam\s*(gift|ajándék)|claim\s*(your\s*)?(gift|nitro|reward)|i'?m\s*leaving\s*cs|giving\s*away\s*(my\s*)?(skins|inventory)|3\s*months?\s*(of\s*)?nitro)/i;
const URL_RE = /\bhttps?:\/\/([^\s/<>)"']+)[^\s<>)"']*/gi;
const domainOf = (host) => host.toLowerCase().replace(/^www\./, '').replace(/:\d+$/, '');
const isOfficial = (domain) => [...OFFICIAL, ...(scamCfg().allowDomains ?? [])].some((good) => domain === good || domain.endsWith(`.${good}`));
const editDistance = (a, b) => {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const tmp = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return row[b.length];
};

// Megmondja, miért gyanús a link (vagy null).
function scamReason(text) {
  const domains = [...String(text).matchAll(URL_RE)].map((m) => domainOf(m[1]));
  // Álcázott link: [discord.com](valami-más.ru)
  const masked = [...String(text).matchAll(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/gi)]
    .find(([, label, url]) => /\b[\w-]+\.(com|gg|net|ru|xyz|gift)\b/i.test(label) && !isOfficial(domainOf(new URL(url).hostname)));
  if (masked) return 'masked';
  for (const domain of domains) {
    if (isOfficial(domain)) continue;
    if ((scamCfg().extraDomains ?? []).some((bad) => domain === bad || domain.endsWith(`.${bad}`))) return 'list';
    if (domain.startsWith('xn--') || domain.includes('.xn--')) return 'punycode';
    if (LOOKALIKE.test(domain)) return 'lookalike';
    const base = domain.split('.').slice(-2, -1)[0] ?? '';
    if (['discord', 'discordapp', 'steamcommunity', 'steampowered'].some((good) => base !== good && base.length >= 5 && editDistance(base, good) <= 2)) return 'lookalike';
    if (BAIT_WORDS.some((word) => domain.includes(word)) && SCAM_TEXT.test(text)) return 'bait';
  }
  if (domains.some((d) => !isOfficial(d)) && SCAM_TEXT.test(text) && /@everyone|@here/.test(text)) return 'bait';
  return null;
}

async function checkScam(message) {
  if (scamCfg().enabled === false) return false;
  const reason = scamReason(message.content);
  if (!reason) return false;
  await message.delete().catch(() => {});
  await shortNotice(message.channel, tr.server('scamGone', { user: `<@${message.author.id}>` }));
  remember('scam', message.author.id, { channelId: message.channel.id, text: reason });
  await sendLog(message.guild, { title: tr.server('logScam'), description: tr.server('logBody', { user: message.author.id, channel: message.channel.id, text: `||${message.content.slice(0, 900)}||` }), color: settings.errorColor });
  notify('automod', '🎣 Átverős link', `${message.author.username} • #${message.channel.name ?? ''}`, { tags: ['fishing_pole_and_fish'], priority: 4 });
  // Általában feltört fiók küldi: némítás (vagy kirúgás / kitiltás), és szólunk neki privátban.
  const action = scamCfg().action ?? 'timeout';
  const member = message.member;
  if (action === 'timeout' && member?.moderatable) await member.timeout(Math.min(672, Number(scamCfg().timeoutHours) || 24) * 3600000, 'Átverős link (automod)').catch(() => {});
  if (action === 'kick' && member?.kickable) await member.kick('Átverős link (automod)').catch(() => {});
  if (action === 'ban' && member?.bannable) await member.ban({ reason: 'Átverős link (automod)', deleteMessageSeconds: 3600 }).catch(() => {});
  await message.author.send(tr.server('scamDm', { guild: message.guild.name })).catch(() => {});
  return true;
}

// ===== Spam szűrők =====
const spamCfg = () => cfg().spam ?? {};
const recent = new Map(); // userId → [{ text, time, message }]
const EMOJI_RE = /<a?:\w+:\d+>|\p{Extended_Pictographic}/gu;

async function spamHit(message, kind, noticeKey, warnKey) {
  await message.delete().catch(() => {});
  await shortNotice(message.channel, tr.server(noticeKey, { user: `<@${message.author.id}>` }));
  remember(kind, message.author.id, { channelId: message.channel.id, text: message.content.slice(0, 120) });
  await sendLog(message.guild, { title: tr.server('logSpam', { kind }), description: tr.server('logBody', { user: message.author.id, channel: message.channel.id, text: message.content.slice(0, 900) }), color: settings.warningColor });
  if (warnKey) await maybeWarn(message, tr.server(warnKey), true);
  return true;
}

async function checkSpam(message) {
  const c = spamCfg();
  const text = message.content;
  // Tömeges említés: különböző tagok és rangok, a @everyone is számít.
  const m = c.mentions ?? {};
  if (m.enabled !== false) {
    const count = new Set([...message.mentions.users.keys(), ...message.mentions.roles.keys()]).size + (message.mentions.everyone ? 5 : 0);
    if (count >= (Number(m.max) || 5)) return spamHit(message, 'mentions', 'mentionGone', m.warn !== false ? 'warnMention' : null);
  }
  // Csupa nagybetű: csak hosszabb üzenetnél, a betűk legalább X%-a nagy.
  const caps = c.caps ?? {};
  if (caps.enabled !== false) {
    const letters = text.replace(/<[^>]+>|https?:\/\/\S+/g, '').match(/\p{L}/gu) ?? [];
    const upper = letters.filter((ch) => ch !== ch.toLowerCase()).length;
    if (letters.length >= (Number(caps.minLength) || 12) && (upper / letters.length) * 100 >= (Number(caps.percent) || 75)) {
      return spamHit(message, 'caps', 'capsGone', null);
    }
  }
  // Túl sok emoji.
  const emoji = c.emoji ?? {};
  if (emoji.enabled !== false && (text.match(EMOJI_RE) ?? []).length > (Number(emoji.max) || 10)) return spamHit(message, 'emoji', 'emojiGone', null);
  // Ugyanaz az üzenet többször, rövid időn belül (akár más csatornákban is).
  const dup = c.duplicates ?? {};
  if (dup.enabled !== false) {
    const key = text.toLowerCase().replace(/\s+/g, ' ').trim();
    const windowMs = (Number(dup.seconds) || 30) * 1000;
    const list = (recent.get(message.author.id) ?? []).filter((item) => Date.now() - item.time < windowMs);
    list.push({ key, time: Date.now(), message });
    recent.set(message.author.id, list.slice(-20));
    if (recent.size > 5000) recent.delete(recent.keys().next().value);
    const same = list.filter((item) => item.key === key);
    // A rövid válaszok (ok, xd, igen) nem számítanak.
    if (key.length >= 5 && same.length >= (Number(dup.count) || 3)) {
      for (const item of same.slice(0, -1)) await item.message.delete().catch(() => {});
      recent.set(message.author.id, list.filter((item) => item.key !== key));
      const minutes = Number(dup.timeoutMinutes) || 0;
      if (minutes && message.member?.moderatable) await message.member.timeout(minutes * 60000, 'Ismételt üzenet, spam (automod)').catch(() => {});
      return spamHit(message, 'duplicate', 'dupGone', dup.warn ? 'warnDup' : null);
    }
  }
  return false;
}

async function onMessage(message) {
  if (!message.guild || message.guild.id !== config.guildId || message.author?.bot || message.webhookId) return;
  if (!message.content || exempt(message.member)) return;
  // Az átverős link a legfontosabb, az megy először.
  if (await checkScam(message)) return;
  if (await checkLinks(message)) return;
  if (await checkWords(message)) return;
  await checkSpam(message);
}

async function onEdit(oldMessage, newMessage) {
  if (newMessage.partial) newMessage = await newMessage.fetch().catch(() => null);
  if (newMessage && newMessage.content !== oldMessage?.content) await onMessage(newMessage);
}

// ===== Gyanús új fiók =====
function ageText(ms) {
  const hours = Math.max(1, Math.floor(ms / 3600000));
  return hours < 48 ? tr.server('ageHours', { n: hours }) : tr.server('ageDays', { n: Math.floor(hours / 24) });
}

function reviewButtons(userId, disabled = false) {
  return [new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId(`am:ok:${userId}`).setLabel(tr.server('ok')).setEmoji('✅').setStyle(ButtonStyle.Success).setDisabled(disabled),
    new ButtonBuilder().setCustomId(`am:kick:${userId}`).setLabel(tr.server('kick')).setEmoji('👢').setStyle(ButtonStyle.Secondary).setDisabled(disabled),
    new ButtonBuilder().setCustomId(`am:ban:${userId}`).setLabel(tr.server('ban')).setEmoji('🔨').setStyle(ButtonStyle.Danger).setDisabled(disabled),
  )];
}

async function onJoin(member) {
  const c = newCfg();
  if (c.enabled === false || member.guild.id !== config.guildId || member.user.bot) return;
  const ageMs = Date.now() - member.user.createdTimestamp;
  if (ageMs >= (c.days ?? 1) * 86400000) return;

  const hours = c.timeoutHours ?? 24;
  let timedOut = false;
  if (c.action === 'timeout' && member.moderatable) {
    timedOut = await member.timeout(Math.min(hours, 672) * 3600000, 'Gyanús új fiók (automod)').then(() => true).catch(() => false);
  }
  remember('newAccount', member.id, { text: member.user.username, timedOut });
  const embed = new EmbedBuilder().setColor(settings.warningColor ?? 0xf5b947).setTitle(tr.server('newTitle'))
    .setDescription(tr.server('newBody', { user: member.id, name: member.user.username, age: ageText(ageMs), created: `<t:${Math.floor(member.user.createdTimestamp / 1000)}:R>` })
      + (timedOut ? tr.server('newTimeout', { hours }) : ''))
    .setThumbnail(member.user.displayAvatarURL({ size: 128 })).setTimestamp();
  const target = c.channelId ? await member.guild.channels.fetch(c.channelId).catch(() => null) : null;
  if (target?.isTextBased?.()) await target.send({ embeds: [embed], components: reviewButtons(member.id), allowedMentions: { parse: [] } }).catch(() => {});
  else await sendLog(member.guild, { title: tr.server('newTitle'), description: embed.data.description, color: settings.warningColor });
  await notify('automod', '🕵️ Gyanús új fiók', `${member.user.username} belépett, a fiókja ${ageText(ageMs)}.`, { tags: ['detective'], priority: 4 });
}

async function review(interaction, [action, userId]) {
  const t = tr.user(interaction);
  if (!interaction.memberPermissions?.has(PermissionFlagsBits.ModerateMembers)) {
    return void (await interaction.reply({ content: t('noPerm'), flags: MessageFlags.Ephemeral }));
  }
  const member = await interaction.guild.members.fetch(userId).catch(() => null);
  if (!member && action !== 'ok') return void (await interaction.reply({ content: t('gone'), flags: MessageFlags.Ephemeral }));
  try {
    if (action === 'ok' && member?.isCommunicationDisabled?.()) await member.timeout(null, `Rendben: ${interaction.user.username}`).catch(() => {});
    if (action === 'kick') await member.kick(`Gyanús új fiók: ${interaction.user.username}`);
    if (action === 'ban') await member.ban({ reason: `Gyanús új fiók: ${interaction.user.username}` });
  } catch {
    return void (await interaction.reply({ content: t('failed'), flags: MessageFlags.Ephemeral }));
  }
  const key = { ok: 'handledOk', kick: 'handledKick', ban: 'handledBan' }[action];
  const embed = EmbedBuilder.from(interaction.message.embeds[0] ?? {}).setFooter({ text: tr.server(key, { mod: interaction.user.username }) });
  await interaction.update({ embeds: [embed], components: reviewButtons(userId, true) });
}

module.exports = {
  intents: () => [GatewayIntentBits.GuildMessages, GatewayIntentBits.GuildMembers, ...(contentBlocked() ? [] : [GatewayIntentBits.MessageContent])],
  events: {
    [Events.MessageCreate]: onMessage,
    [Events.MessageUpdate]: onEdit,
    [Events.GuildMemberAdd]: onJoin,
  },
  handlers: { am: review },
  hits,
  contentBlocked,
  FALLBACK_FILE,
  _internal: { findBadWord, normalize, linkAllowedHere, INVITE_RE, scamReason, checkSpam },
};
