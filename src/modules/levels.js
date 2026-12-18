// Emeletek: szintrendszer XP-vel chatelésért és hangcsatornában töltött időért.
// Lobby → 1. emelet → ... → PENTHOUSE. Szintlépéskor neon kép, a beállított szinteken rang jár.
// Ez a modul gyűjti a csapat-statisztikához az aktivitást is (üzenetek, VC percek).
const {
  AttachmentBuilder, ChannelType, EmbedBuilder, Events, GatewayIntentBits, MessageFlags, SlashCommandBuilder,
} = require('discord.js');
const settings = require('../../settings');
const config = require('../config');
const activity = require('../activity');
const { readJson, writeJson } = require('../store');
const { langOf, named, translator } = require('../i18n');
const { levelUpImage, rankCard, huNumber } = require('../welcomeImage');

const tr = translator({
  hu: {
    lobby: 'Lobby',
    floor: '{n}. emelet',
    penthouse: 'PENTHOUSE',
    levelUp: '🎉 {user} feljebb lépett: **{floor}** (szint {level})!',
    newRole: '🏷️ Új rang: <@&{role}>',
    noData: 'Még nincs XP-d. Chatelj vagy lógj VC-ben, és jönnek az emeletek!',
    noDataOther: '**{name}** még nem gyűjtött XP-t.',
    topTitle: '✧ ˚ Emeletek ranglista ˚ ✧',
    topEmpty: 'Még senki nem gyűjtött XP-t.',
    topLine: '**#{rank}** <@{user}> · {floor} · {xp} XP',
    disabled: 'A szintrendszer jelenleg ki van kapcsolva.',
    you: '\n\n👤 A te helyed: **#{rank}** · {floor}',
  },
  en: {
    lobby: 'Lobby',
    floor: 'Floor {n}',
    penthouse: 'PENTHOUSE',
    levelUp: '🎉 {user} moved up to **{floor}** (level {level})!',
    newRole: '🏷️ New role: <@&{role}>',
    noData: 'You have no XP yet. Chat or hang out in voice to climb the floors!',
    noDataOther: '**{name}** has no XP yet.',
    topTitle: '✧ ˚ Floors leaderboard ˚ ✧',
    topEmpty: 'Nobody has XP yet.',
    topLine: '**#{rank}** <@{user}> · {floor} · {xp} XP',
    disabled: 'The level system is currently turned off.',
    you: '\n\n👤 Your rank: **#{rank}** · {floor}',
  },
});

const cfg = () => settings.levels ?? {};
const enabled = () => cfg().enabled !== false && require('../moduleSwitch').isOn('levels.js');
const FILE = 'levels';
let cache = null;
let dirty = false;
const data = () => (cache ??= readJson(FILE, { users: {} }));
function flush() {
  if (!dirty) return;
  writeJson(FILE, data());
  dirty = false;
}
setInterval(flush, 60000).unref?.();
process.once('exit', flush);

// Ennyi XP kell a következő szinthez (szint 0 → 1: 100 XP, utána egyre több).
const needFor = (level) => 5 * level * level + 50 * level + 100;
function levelOf(totalXp) {
  let level = 0;
  let rest = totalXp;
  while (rest >= needFor(level)) {
    rest -= needFor(level);
    level += 1;
  }
  return { level, xp: rest, need: needFor(level) };
}

function floorName(level, lang) {
  const T = tr.as(lang);
  if (level >= (Number(cfg().penthouseLevel) || 50)) return T('penthouse');
  if (level <= 0) return T('lobby');
  return T('floor', { n: level });
}
const floorBoth = (level) => {
  const hu = floorName(level, 'hu');
  const en = floorName(level, 'en');
  return hu === en ? hu : `${hu} · ${en}`;
};

const isIgnoredChannel = (channelId) => (cfg().ignoredChannelIds ?? []).includes(channelId);

async function addXp(member, amount, channel) {
  const users = data().users;
  const entry = (users[member.id] ??= { xp: 0, messages: 0, voiceMinutes: 0, last: 0 });
  const before = levelOf(entry.xp).level;
  entry.xp += amount;
  dirty = true;
  const after = levelOf(entry.xp).level;
  if (after > before) await announce(member, after, channel).catch((error) => console.error('Szintlépés hiba:', error.message));
}

async function announce(member, level, channel) {
  // Jutalomrangok: az elért szintekhez tartozó rangok (a vezérlőpulton állítható).
  const rewards = (cfg().rewards ?? []).filter((reward) => reward.roleId && Number(reward.count) <= level)
    .sort((a, b) => a.count - b.count);
  const newReward = rewards.find((reward) => Number(reward.count) === level);
  if (rewards.length) {
    const keep = cfg().stackRoles === false ? [rewards.at(-1).roleId] : rewards.map((reward) => reward.roleId);
    const drop = (cfg().rewards ?? []).map((reward) => reward.roleId).filter((id) => id && !keep.includes(id));
    for (const id of keep) if (!member.roles.cache.has(id)) await member.roles.add(id, `Emelet: szint ${level}`).catch(() => {});
    for (const id of drop) if (member.roles.cache.has(id)) await member.roles.remove(id, `Emelet: szint ${level}`).catch(() => {});
  }
  if (cfg().announce === false) return;
  const target = cfg().channelId ? await member.guild.channels.fetch(cfg().channelId).catch(() => null) : channel;
  if (!target?.send) return;
  const hu = tr.as('hu');
  const en = tr.as('en');
  const lines = [
    `🇭🇺 ${hu('levelUp', { user: `<@${member.id}>`, floor: floorName(level, 'hu'), level })}`,
    `🌐 ${en('levelUp', { user: `<@${member.id}>`, floor: floorName(level, 'en'), level })}`,
  ];
  if (newReward) lines.push(hu('newRole', { role: newReward.roleId }));
  const png = await levelUpImage(member.displayName, floorName(level, 'hu'), floorName(level, 'en')).catch(() => null);
  await target.send({
    content: lines.join('\n'),
    files: png ? [new AttachmentBuilder(png, { name: 'level-up.png' })] : [],
    allowedMentions: { users: [member.id] },
  });
}

async function onMessage(message) {
  if (!message.guild || message.author.bot || message.webhookId) return;
  if (message.guild.id !== config.guildId) return;
  activity.addMessage(message.author.id);
  if (!enabled() || isIgnoredChannel(message.channelId)) return;
  const entry = (data().users[message.author.id] ??= { xp: 0, messages: 0, voiceMinutes: 0, last: 0 });
  entry.messages += 1;
  dirty = true;
  // Spam ellen: percenként csak egyszer jár XP üzenetért.
  if (Date.now() - entry.last < 60000) return;
  entry.last = Date.now();
  const member = message.member ?? await message.guild.members.fetch(message.author.id).catch(() => null);
  if (member) await addXp(member, 15 + Math.floor(Math.random() * 11), message.channel);
}

// Percenként: aki legalább egy másik emberrel VC-ben van (és nincs némítva/süketítve, nem AFK csatornán), kap XP-t.
async function voiceTick(client) {
  const guild = client.guilds.cache.get(config.guildId);
  if (!guild) return;
  for (const channel of guild.channels.cache.values()) {
    if (channel.type !== ChannelType.GuildVoice && channel.type !== ChannelType.GuildStageVoice) continue;
    if (channel.id === guild.afkChannelId) continue;
    const humans = [...channel.members.values()].filter((member) => !member.user.bot);
    for (const member of humans) {
      activity.addVoiceMinutes(member.id, 1);
      if (!enabled() || humans.length < 2 || isIgnoredChannel(channel.id)) continue;
      if (member.voice.selfDeaf || member.voice.serverDeaf) continue;
      const entry = (data().users[member.id] ??= { xp: 0, messages: 0, voiceMinutes: 0, last: 0 });
      entry.voiceMinutes += 1;
      dirty = true;
      await addXp(member, member.voice.selfMute ? 4 : 8, null);
    }
  }
}

function ranking() {
  return Object.entries(data().users).filter(([, entry]) => entry.xp > 0).sort((a, b) => b[1].xp - a[1].xp);
}

async function rank(interaction) {
  const t = tr.user(interaction);
  if (!enabled()) return void (await interaction.reply({ content: t('disabled'), flags: MessageFlags.Ephemeral }));
  const user = interaction.options.getUser('member') ?? interaction.user;
  const entry = data().users[user.id];
  if (!entry?.xp) {
    const content = user.id === interaction.user.id ? t('noData') : t('noDataOther', { name: user.username });
    return void (await interaction.reply({ content, flags: MessageFlags.Ephemeral }));
  }
  await interaction.deferReply();
  const member = await interaction.guild.members.fetch(user.id).catch(() => null);
  const { level, xp, need } = levelOf(entry.xp);
  const place = ranking().findIndex(([id]) => id === user.id) + 1;
  const png = await rankCard({
    displayName: member?.displayName ?? user.username,
    avatarUrl: user.displayAvatarURL({ extension: 'png', size: 256 }),
    floor: floorBoth(level), level, xp, need, rank: place,
    messages: entry.messages, voiceMinutes: entry.voiceMinutes,
  }).catch(() => null);
  if (png) return void (await interaction.editReply({ files: [new AttachmentBuilder(png, { name: 'rang.png' })] }));
  await interaction.editReply(`${floorBoth(level)} · LVL ${level} · ${huNumber(xp)}/${huNumber(need)} XP · #${place}`);
}

async function top(interaction) {
  const t = tr.user(interaction);
  if (!enabled()) return void (await interaction.reply({ content: t('disabled'), flags: MessageFlags.Ephemeral }));
  const list = ranking();
  const lines = list.slice(0, 10).map(([id, entry], index) => {
    const medal = ['🥇', '🥈', '🥉'][index] ?? (index === 9 ? '╰' : '┊');
    return `${medal} ${t('topLine', { rank: index + 1, user: id, floor: floorName(levelOf(entry.xp).level, langOf(interaction.locale)), xp: huNumber(entry.xp) })}`;
  });
  const place = list.findIndex(([id]) => id === interaction.user.id);
  let description = lines.join('\n') || t('topEmpty');
  if (place >= 10) description += t('you', { rank: place + 1, floor: floorName(levelOf(list[place][1].xp).level, langOf(interaction.locale)) });
  const embed = new EmbedBuilder().setColor(0xa855f7).setTitle(t('topTitle')).setDescription(description)
    .setFooter({ text: `${interaction.guild.name} · ${list.length} tag / members` });
  await interaction.reply({ embeds: [embed], allowedMentions: { parse: [] } });
}

module.exports = {
  intents: () => [GatewayIntentBits.GuildMessages, GatewayIntentBits.GuildVoiceStates],
  commands: [
    named(new SlashCommandBuilder(), ['rank', 'Show your floor and level card'], ['rang', 'Megmutatja az emeleted és a szinted'])
      .addUserOption((option) => named(option, ['member', 'Whose card?'], ['tag', 'Kinek a kártyája?'])),
    named(new SlashCommandBuilder(), ['leaderboard', 'Top 10 on the floors'], ['top', 'Az emeletek top 10-es ranglistája']),
  ],
  handlers: { rank, leaderboard: top },
  events: {
    [Events.MessageCreate]: onMessage,
    [Events.ClientReady]: (client) => {
      setInterval(() => voiceTick(client).catch((error) => console.error('VC XP hiba:', error.message)), 60000).unref?.();
    },
  },
  _internal: { levelOf, needFor, floorName, data, addXp, voiceTick, onMessage, flush },
};
