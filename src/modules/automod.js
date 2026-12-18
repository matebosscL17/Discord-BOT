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

async function onMessage(message) {
  if (!message.guild || message.guild.id !== config.guildId || message.author?.bot || message.webhookId) return;
  if (!message.content || exempt(message.member)) return;
  if (await checkLinks(message)) return;
  await checkWords(message);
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
  _internal: { findBadWord, normalize, linkAllowedHere, INVITE_RE },
};
