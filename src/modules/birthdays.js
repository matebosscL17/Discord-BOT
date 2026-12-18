// Születésnap: a tagok megadják a hónapot és a napot (évet nem kérünk), és aznap a bot
// felköszönti őket neon képpel, és egy napra születésnapos rangot kapnak.
const { AttachmentBuilder, EmbedBuilder, Events, MessageFlags, SlashCommandBuilder } = require('discord.js');
const settings = require('../../settings');
const config = require('../config');
const { readJson, writeJson } = require('../store');
const { named, translator } = require('../i18n');
const { birthdayImage } = require('../welcomeImage');

const tr = translator({
  hu: {
    saved: '🎂 Elmentve: **{date}** – aznap felköszöntünk!',
    removed: '🗑️ Töröltem a születésnapod.',
    none: 'Nincs elmentett születésnapod.',
    bad: 'Ilyen dátum nincs. Nézd meg a hónapot és a napot!',
    listTitle: '🎂 Közelgő születésnapok',
    listEmpty: 'Még senki nem adta meg a születésnapját. Írd be: /szulinap beallit',
    today: 'ma! 🎉',
    inDays: '{n} nap múlva',
    disabled: 'A születésnapok jelenleg ki vannak kapcsolva.',
    months: 'január,február,március,április,május,június,július,augusztus,szeptember,október,november,december',
  },
  en: {
    saved: '🎂 Saved: **{date}** – we will celebrate you on that day!',
    removed: '🗑️ Your birthday was removed.',
    none: 'You have no saved birthday.',
    bad: 'That date does not exist. Check the month and the day!',
    listTitle: '🎂 Upcoming birthdays',
    listEmpty: 'Nobody has set their birthday yet. Type: /birthday set',
    today: 'today! 🎉',
    inDays: 'in {n} days',
    disabled: 'Birthdays are currently turned off.',
    months: 'January,February,March,April,May,June,July,August,September,October,November,December',
  },
});

const cfg = () => settings.birthdays ?? {};
const enabled = () => cfg().enabled !== false && require('../moduleSwitch').isOn('birthdays.js');
const FILE = 'birthdays';
const load = () => readJson(FILE, { users: {}, lastDay: '', celebrating: [] });
const save = (data) => writeJson(FILE, data);
const TIME_ZONE = 'Europe/Budapest';

// A mai nap Budapesten: { y, m, d, key }
function today(now = Date.now()) {
  const [y, m, d] = new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE }).format(now).split('-').map(Number);
  return { y, m, d, key: `${y}-${m}-${d}` };
}
const valid = (m, d) => m >= 1 && m <= 12 && d >= 1 && d <= new Date(Date.UTC(2024, m, 0)).getUTCDate();
const monthName = (t, m) => t('months').split(',')[m - 1];
const dateText = (t, lang, m, d) => (lang === 'en' ? `${monthName(t, m)} ${d}` : `${monthName(t, m)} ${d}.`);

async function setBirthday(interaction) {
  const t = tr.user(interaction);
  if (!enabled()) return void (await interaction.reply({ content: t('disabled'), flags: MessageFlags.Ephemeral }));
  const m = interaction.options.getInteger('month', true);
  const d = interaction.options.getInteger('day', true);
  if (!valid(m, d)) return void (await interaction.reply({ content: t('bad'), flags: MessageFlags.Ephemeral }));
  const data = load();
  data.users[interaction.user.id] = { m, d };
  save(data);
  const lang = String(interaction.locale).startsWith('hu') ? 'hu' : 'en';
  await interaction.reply({ content: t('saved', { date: dateText(t, lang, m, d) }), flags: MessageFlags.Ephemeral });
}

async function removeBirthday(interaction) {
  const t = tr.user(interaction);
  const data = load();
  if (!data.users[interaction.user.id]) return void (await interaction.reply({ content: t('none'), flags: MessageFlags.Ephemeral }));
  delete data.users[interaction.user.id];
  save(data);
  await interaction.reply({ content: t('removed'), flags: MessageFlags.Ephemeral });
}

function daysUntil(m, d, now = today()) {
  const base = Date.UTC(now.y, now.m - 1, now.d);
  let next = Date.UTC(now.y, m - 1, d);
  if (m === 2 && d === 29 && !valid(2, 29)) next = Date.UTC(now.y, 1, 28);
  if (next < base) next = Date.UTC(now.y + 1, m - 1, d);
  return Math.round((next - base) / 86400000);
}

async function list(interaction) {
  const t = tr.user(interaction);
  const lang = String(interaction.locale).startsWith('hu') ? 'hu' : 'en';
  const entries = Object.entries(load().users)
    .map(([id, b]) => ({ id, ...b, left: daysUntil(b.m, b.d) }))
    .sort((a, b) => a.left - b.left).slice(0, 15);
  const lines = entries.map((e, i) => {
    const tree = i === entries.length - 1 ? '╰' : (i === 0 ? '╭' : '┊');
    return `${tree}🎂 <@${e.id}> · ${dateText(t, lang, e.m, e.d)} · ${e.left === 0 ? t('today') : t('inDays', { n: e.left })}`;
  });
  const embed = new EmbedBuilder().setColor(0xec4899).setTitle(t('listTitle')).setDescription(lines.join('\n') || t('listEmpty'));
  await interaction.reply({ embeds: [embed], allowedMentions: { parse: [] } });
}

// Percenként ellenőrzi, hogy új nap van-e. Új napon: tegnapi ünnepeltektől elveszi a rangot, a maiakat felköszönti.
async function tick(client) {
  if (!enabled()) return;
  const guild = client.guilds.cache.get(config.guildId);
  if (!guild) return;
  const now = today();
  const data = load();
  if (data.lastDay === now.key) return;
  // Csak reggel 8 után köszönt (budapesti idő szerint), hogy ne éjfélkor pingeljen.
  const hour = Number(new Intl.DateTimeFormat('en-GB', { timeZone: TIME_ZONE, hour: '2-digit', hourCycle: 'h23' }).format(Date.now()));
  if (hour < (Number(cfg().hour) || 8)) return;

  if (cfg().roleId) {
    for (const id of data.celebrating ?? []) {
      const member = await guild.members.fetch(id).catch(() => null);
      await member?.roles.remove(cfg().roleId, 'Születésnap vége').catch(() => {});
    }
  }
  const leapFix = (b) => b.m === 2 && b.d === 29 && !valid(2, 29) && now.m === 2 && now.d === 28;
  const ids = Object.entries(data.users).filter(([, b]) => (b.m === now.m && b.d === now.d) || leapFix(b)).map(([id]) => id);
  data.lastDay = now.key;
  data.celebrating = [];
  save(data);

  const channel = cfg().channelId ? await guild.channels.fetch(cfg().channelId).catch(() => null) : null;
  for (const id of ids) {
    const member = await guild.members.fetch(id).catch(() => null);
    if (!member) continue;
    data.celebrating.push(id);
    if (cfg().roleId) await member.roles.add(cfg().roleId, 'Születésnap 🎂').catch(() => {});
    if (!channel) continue;
    const png = await birthdayImage(member.displayName).catch(() => null);
    await channel.send({
      content: `🎂 🇭🇺 Boldog születésnapot, <@${id}>! Az egész ${guild.name} nevében minden jót kívánunk! 🎉\n🌐 Happy birthday, <@${id}>! Have an amazing day! 🎉`,
      files: png ? [new AttachmentBuilder(png, { name: 'birthday.png' })] : [],
      allowedMentions: { users: [id] },
    }).catch((error) => console.error('Születésnap üzenet hiba:', error.message));
  }
  save(data);
}

module.exports = {
  commands: [
    named(new SlashCommandBuilder(), ['birthday', 'Birthdays'], ['szulinap', 'Születésnapok'])
      .addSubcommand((sub) => named(sub, ['set', 'Save your birthday'], ['beallit', 'Elmented a születésnapod'])
        .addIntegerOption((option) => named(option, ['month', 'Month (1-12)'], ['honap', 'Hónap (1-12)']).setRequired(true).setMinValue(1).setMaxValue(12))
        .addIntegerOption((option) => named(option, ['day', 'Day (1-31)'], ['nap', 'Nap (1-31)']).setRequired(true).setMinValue(1).setMaxValue(31)))
      .addSubcommand((sub) => named(sub, ['remove', 'Remove your birthday'], ['torol', 'Törlöd a születésnapod']))
      .addSubcommand((sub) => named(sub, ['list', 'Upcoming birthdays'], ['lista', 'Közelgő születésnapok'])),
  ],
  handlers: {
    birthday: (interaction) => ({ set: setBirthday, remove: removeBirthday, list })[interaction.options.getSubcommand()](interaction),
  },
  events: {
    [Events.ClientReady]: (client) => {
      tick(client).catch(console.error);
      setInterval(() => tick(client).catch((error) => console.error('Születésnap hiba:', error.message)), 60000).unref?.();
    },
  },
  _internal: { tick, daysUntil, valid, today },
};
