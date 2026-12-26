// Csapat online panel: egy élő üzenet, amin a tagok látják, ki elérhető most a csapatból.
// A csapattagok egy gombbal lépnek szolgálatba / ki. X óra után magától kilépteti őket, ha elfelejtik.
// Ha a jelenlét (presence) be van kapcsolva a botnál, azt is mutatja, ki online, de nincs szolgálatban.
const {
  ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelType, EmbedBuilder, Events, GatewayIntentBits,
  PermissionFlagsBits, SlashCommandBuilder,
} = require('discord.js');
const settings = require('../../settings');
const config = require('../config');
const team = require('./team');
const { ephemeral } = require('../utils');
const { readJson, writeJson } = require('../store');
const { named, translator } = require('../i18n');

const FILE = 'staff-duty';
const tr = translator({
  hu: {
    notStaff: 'Ezt csak a csapattagok használhatják.',
    onNow: '🟢 Szolgálatba léptél. A panelen most látják a tagok, hogy elérhető vagy.',
    offNow: '🔴 Kiléptél a szolgálatból.',
    alreadyOn: 'Már szolgálatban vagy ({since} óta).',
    alreadyOff: 'Nem voltál szolgálatban.',
    posted: '✅ A csapat panel kint van. Percenként magától frissül.',
    badChannel: 'Ide nem tudok írni. Válassz szöveges csatornát, ahol a botnak van joga írni.',
    disabled: 'A csapat panel ki van kapcsolva a vezérlőpulton.',
  },
  en: {
    notStaff: 'Only team members can use this.',
    onNow: '🟢 You are on duty. Members now see on the panel that you are available.',
    offNow: '🔴 You went off duty.',
    alreadyOn: 'You are already on duty (since {since}).',
    alreadyOff: 'You were not on duty.',
    posted: '✅ The team panel is posted. It updates itself every minute.',
    badChannel: 'I cannot write there. Pick a text channel where the bot can send messages.',
    disabled: 'The team panel is turned off on the dashboard.',
  },
});

const cfg = () => settings.staffPanel ?? {};
const enabled = () => cfg().enabled !== false;
const load = () => {
  const data = readJson(FILE, { duty: {}, lastSeen: {}, panels: [] });
  data.duty ??= {}; data.lastSeen ??= {}; data.panels ??= [];
  return data;
};
const save = (data) => writeJson(FILE, data);
const clock = (time) => new Intl.DateTimeFormat('hu-HU', { timeZone: 'Europe/Budapest', hour: '2-digit', minute: '2-digit' }).format(time);

// Mennyi ideje: "5 perce / 5 min ago"
function ago(time) {
  const minutes = Math.max(0, Math.round((Date.now() - time) / 60000));
  if (minutes < 1) return 'most / now';
  if (minutes < 60) return `${minutes} perce / ${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 48) return `${hours} órája / ${hours}h ago`;
  const days = Math.round(hours / 24);
  return `${days} napja / ${days}d ago`;
}

const isStaff = (member) => Boolean(member) && !member.user?.bot
  && team._internal.staffRoleIds().some((id) => member.roles?.cache?.has(id));

const lastSeenMemory = {};
let lastSaveSeen = 0;

function staffMembers(guild) {
  return [...(guild?.members?.cache?.values?.() ?? [])].filter(isStaff);
}

const presenceOf = (guild, id) => guild?.presences?.cache?.get(id)?.status ?? null;
const presenceOn = (client) => Boolean(client?.options?.intents?.has?.(GatewayIntentBits.GuildPresences));

// Az állapot, amiből a panel és a vezérlőpult dolgozik.
function snapshot(client) {
  const guild = client?.guilds?.cache?.get(config.guildId);
  const data = load();
  const seen = { ...data.lastSeen, ...lastSeenMemory };
  const withPresence = presenceOn(client);
  const people = staffMembers(guild).map((member) => {
    const status = withPresence ? presenceOf(guild, member.id) : null;
    const since = data.duty[member.id] ?? null;
    return {
      id: member.id,
      name: member.displayName,
      avatar: member.displayAvatarURL?.({ size: 64 }) ?? null,
      onDuty: Boolean(since),
      since,
      online: status ? status !== 'offline' : null,
      status,
      lastSeen: seen[member.id] ?? null,
    };
  });
  const rank = (p) => (p.onDuty ? 0 : p.online ? 1 : 2);
  people.sort((a, b) => rank(a) - rank(b) || (b.lastSeen ?? 0) - (a.lastSeen ?? 0) || a.name.localeCompare(b.name));
  return { people, presence: withPresence, autoOffHours: Number(cfg().autoOffHours) || 8, enabled: enabled() };
}

function panelPayload(client) {
  const { people, presence } = snapshot(client);
  const duty = people.filter((p) => p.onDuty);
  const online = people.filter((p) => !p.onDuty && p.online);
  const away = people.filter((p) => !p.onDuty && !p.online);
  const line = (p, extra) => `<@${p.id}>${extra ? ` · ${extra}` : ''}`;
  const embed = new EmbedBuilder()
    .setColor(duty.length ? 0x22c55e : online.length ? 0xeab308 : 0x6b7280)
    .setTitle('🛎️ Elérhető csapat · Team available')
    .setDescription(duty.length
      ? `Most **${duty.length}** csapattag segít. · **${duty.length}** team member(s) helping now.`
      : 'Most senki sincs szolgálatban. Nyiss ticketet, és amint valaki ráér, válaszol.\nNobody is on duty right now. Open a ticket and someone will answer soon.')
    .addFields({
      name: '🟢 Szolgálatban · On duty',
      value: (duty.map((p) => line(p, `${clock(p.since)} óta / since ${clock(p.since)}`)).join('\n') || '—').slice(0, 1024),
    });
  if (presence) {
    embed.addFields({ name: '🟡 Online · Online', value: (online.map((p) => line(p)).join('\n') || '—').slice(0, 1024) });
  }
  if (cfg().showLastSeen !== false && away.length) {
    embed.addFields({
      name: '⚫ Nem elérhető · Away',
      value: away.slice(0, 15).map((p) => line(p, p.lastSeen ? ago(p.lastSeen) : null)).join('\n').slice(0, 1024),
    });
  }
  embed.setFooter({ text: 'Percenként frissül · Updates every minute' }).setTimestamp();
  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('staff:on').setStyle(ButtonStyle.Success).setEmoji('🟢').setLabel('Szolgálatba / On duty'),
    new ButtonBuilder().setCustomId('staff:off').setStyle(ButtonStyle.Secondary).setEmoji('🔴').setLabel('Kilépek / Off duty'),
  );
  return { embeds: [embed], components: [row], allowedMentions: { parse: [] } };
}

let lastSignature = null;
async function refresh(client, force = false) {
  if (!client) return;
  const payload = panelPayload(client);
  // Csak akkor szerkeszt, ha változott valami (a percek miatt a "perce" szöveg is változás).
  const signature = JSON.stringify(payload.embeds[0].toJSON().fields) + payload.embeds[0].data.description;
  if (!force && signature === lastSignature) return;
  lastSignature = signature;
  const data = load();
  const keep = [];
  for (const panel of data.panels) {
    const channel = await client.channels.fetch(panel.channelId).catch(() => null);
    const message = await channel?.messages?.fetch(panel.messageId).catch(() => null);
    if (!message) continue;
    await message.edit(payload).catch((error) => console.error('Csapat panel frissítés:', error.message));
    keep.push(panel);
  }
  if (keep.length !== data.panels.length) {
    const fresh = load();
    fresh.panels = keep;
    save(fresh);
  }
}

// Aki régóta szolgálatban van, azt kilépteti (elfelejtette kikapcsolni).
function expireDuty() {
  const hours = Number(cfg().autoOffHours) || 8;
  const data = load();
  let changed = false;
  for (const [id, since] of Object.entries(data.duty)) {
    if (Date.now() - since > hours * 3600000) { delete data.duty[id]; changed = true; }
  }
  if (changed) save(data);
}

function saveSeen(force = false) {
  if (!Object.keys(lastSeenMemory).length || (!force && Date.now() - lastSaveSeen < 5 * 60000)) return;
  const data = load();
  Object.assign(data.lastSeen, lastSeenMemory);
  for (const key of Object.keys(lastSeenMemory)) delete lastSeenMemory[key];
  save(data);
  lastSaveSeen = Date.now();
}

function setDuty(userId, on) {
  const data = load();
  const was = data.duty[userId] ?? null;
  if (on && !was) data.duty[userId] = Date.now();
  if (!on && was) delete data.duty[userId];
  data.lastSeen[userId] = Date.now();
  save(data);
  return was;
}

async function postPanel(client, channelId) {
  const channel = await client.channels.fetch(channelId).catch(() => null);
  if (!channel || channel.type !== ChannelType.GuildText) return { ok: false, error: 'channel' };
  const message = await channel.send(panelPayload(client)).catch(() => null);
  if (!message) return { ok: false, error: 'channel' };
  const data = load();
  data.panels = [...data.panels.filter((p) => p.channelId !== channel.id), { channelId: channel.id, messageId: message.id }].slice(-3);
  save(data);
  return { ok: true, channelId: channel.id };
}

async function onButton(interaction) {
  const t = tr.user(interaction);
  if (!isStaff(interaction.member)) return void (await interaction.reply(ephemeral(t('notStaff'))));
  const on = interaction.customId === 'staff:on';
  const was = setDuty(interaction.user.id, on);
  if (on && was) return void (await interaction.reply(ephemeral(t('alreadyOn', { since: clock(was) }))));
  if (!on && !was) return void (await interaction.reply(ephemeral(t('alreadyOff'))));
  await interaction.reply(ephemeral(t(on ? 'onNow' : 'offNow')));
  await refresh(interaction.client, true);
}

async function postCommand(interaction) {
  const t = tr.user(interaction);
  if (!enabled()) return void (await interaction.reply(ephemeral(t('disabled'))));
  const channel = interaction.options.getChannel('channel') ?? interaction.channel;
  const result = await postPanel(interaction.client, channel.id);
  await interaction.reply(ephemeral(t(result.ok ? 'posted' : 'badChannel')));
}

async function dutyCommand(interaction) {
  const t = tr.user(interaction);
  if (!isStaff(interaction.member)) return void (await interaction.reply(ephemeral(t('notStaff'))));
  const data = load();
  const on = !data.duty[interaction.user.id];
  setDuty(interaction.user.id, on);
  await interaction.reply(ephemeral(t(on ? 'onNow' : 'offNow')));
  await refresh(interaction.client, true);
}

function onMessage(message) {
  if (!message.guild || message.author.bot || message.guild.id !== config.guildId) return;
  if (!isStaff(message.member)) return;
  lastSeenMemory[message.author.id] = Date.now();
}

let timer = null;
async function onReady(client) {
  const guild = await client.guilds.fetch(config.guildId).catch(() => null);
  await guild?.members?.fetch?.().catch(() => {});
  clearInterval(timer);
  timer = setInterval(() => {
    if (!enabled()) return;
    expireDuty();
    saveSeen();
    refresh(client).catch(() => {});
  }, 60000);
  timer.unref?.();
  if (enabled()) await refresh(client, true).catch(() => {});
}
process.once('exit', () => saveSeen(true));

module.exports = {
  intents: () => [GatewayIntentBits.GuildMembers, GatewayIntentBits.GuildMessages],
  commands: [
    named(new SlashCommandBuilder(), ['staff-panel', 'Post the live "who is available from the team" panel'],
      ['csapat-panel', 'Kirakja az élő „ki elérhető a csapatból” panelt'])
      .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
      .addChannelOption((option) => named(option, ['channel', 'Where to post (empty = here)'], ['csatorna', 'Hova (üres = ide)'])
        .addChannelTypes(ChannelType.GuildText)),
    named(new SlashCommandBuilder(), ['duty', 'Team: go on or off duty'], ['szolgalat', 'Csapat: szolgálatba lépés vagy kilépés']),
  ],
  handlers: { 'staff-panel': postCommand, duty: dutyCommand, staff: onButton },
  events: { [Events.ClientReady]: onReady, [Events.MessageCreate]: onMessage },
  snapshot,
  setDuty,
  postPanel,
  refresh,
  _internal: { panelPayload, ago, expireDuty },
};
