// AFK: /afk után ha valaki megpingel, a bot szól, hogy épp nem vagy itt. Ha írsz, automatikusan visszajössz.
const { Events, GatewayIntentBits, MessageFlags, SlashCommandBuilder } = require('discord.js');
const settings = require('../../settings');
const config = require('../config');
const { readJson, writeJson } = require('../store');
const { langOf, named, translator } = require('../i18n');

const tr = translator({
  hu: {
    set: '💤 Beállítottam: AFK vagy{reason}. Ha írsz valamit, automatikusan visszajössz.',
    back: '👋 Üdv újra, {user}! {time} voltál AFK.',
    backPings: ' Közben {count} alkalommal pingeltek.',
    isAfk: '💤 **{name}** most AFK{reason} · <t:{since}:R> óta',
    disabled: 'Az AFK jelenleg ki van kapcsolva.',
  },
  en: {
    set: '💤 Done: you are AFK{reason}. When you write something, you are back automatically.',
    back: '👋 Welcome back, {user}! You were AFK for {time}.',
    backPings: ' You were pinged {count} times meanwhile.',
    isAfk: '💤 **{name}** is AFK{reason} · since <t:{since}:R>',
    disabled: 'AFK is currently turned off.',
  },
});

const enabled = () => settings.afk?.enabled !== false;
const FILE = 'afk';
const load = () => readJson(FILE, { users: {} });
const save = (data) => writeJson(FILE, data);
const PREFIX = '[AFK] ';

function duration(ms, lang) {
  const minutes = Math.max(1, Math.round(ms / 60000));
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (lang === 'en') return hours ? `${hours}h ${rest}m` : `${minutes} min`;
  return hours ? `${hours} óra ${rest} perc` : `${minutes} perc`;
}

async function setAfk(interaction) {
  const t = tr.user(interaction);
  if (!enabled()) return void (await interaction.reply({ content: t('disabled'), flags: MessageFlags.Ephemeral }));
  const reason = (interaction.options.getString('reason') ?? '').slice(0, 150).trim();
  const data = load();
  data.users[interaction.user.id] = { reason, since: Date.now(), lang: langOf(interaction.locale), pings: 0 };
  save(data);
  // Becenév elé [AFK] – ha a bot nem tudja átírni (pl. tulaj, magasabb rang), nem baj.
  const member = interaction.member;
  if (member?.manageable && !member.displayName.startsWith(PREFIX)) {
    await member.setNickname(`${PREFIX}${member.displayName}`.slice(0, 32), 'AFK').catch(() => {});
  }
  await interaction.reply({ content: t('set', { reason: reason ? ` (${reason})` : '' }), flags: MessageFlags.Ephemeral });
}

const deleteLater = (message) => setTimeout(() => message?.delete().catch(() => {}), 10000);

async function onMessage(message) {
  if (!enabled() || !message.guild || message.author.bot || message.guild.id !== config.guildId) return;
  const data = load();
  let changed = false;

  // Visszajött: írt valamit.
  const own = data.users[message.author.id];
  if (own && Date.now() - own.since > 5000) {
    delete data.users[message.author.id];
    changed = true;
    const member = message.member;
    if (member?.manageable && member.nickname?.startsWith(PREFIX)) {
      const original = member.nickname.slice(PREFIX.length);
      await member.setNickname(original === member.user.username ? null : original, 'AFK vége').catch(() => {});
    }
    const T = tr.as(own.lang);
    const text = T('back', { user: `<@${message.author.id}>`, time: duration(Date.now() - own.since, own.lang) })
      + (own.pings ? T('backPings', { count: own.pings }) : '');
    deleteLater(await message.reply({ content: text, allowedMentions: { parse: [] } }).catch(() => null));
  }

  // Valaki AFK-st pingelt.
  const mentioned = [...message.mentions.users.values()].filter((user) => user.id !== message.author.id && data.users[user.id]);
  if (mentioned.length) {
    const lines = mentioned.slice(0, 5).map((user) => {
      const entry = data.users[user.id];
      entry.pings = (entry.pings ?? 0) + 1;
      changed = true;
      const name = message.guild.members.cache.get(user.id)?.displayName?.replace(PREFIX, '') ?? user.username;
      const hu = tr.as('hu')('isAfk', { name, reason: entry.reason ? `: ${entry.reason}` : '', since: Math.floor(entry.since / 1000) });
      const en = tr.as('en')('isAfk', { name, reason: entry.reason ? `: ${entry.reason}` : '', since: Math.floor(entry.since / 1000) });
      return `${hu}\n-# ${en}`;
    });
    deleteLater(await message.reply({ content: lines.join('\n'), allowedMentions: { parse: [] } }).catch(() => null));
  }
  if (changed) save(data);
}

module.exports = {
  intents: () => (enabled() ? [GatewayIntentBits.GuildMessages] : []),
  commands: [
    named(new SlashCommandBuilder(), ['afk', 'Set yourself AFK'], ['afk', 'AFK-ra állítasz magad'])
      .addStringOption((option) => named(option, ['reason', 'Why are you away? (optional)'], ['ok', 'Miért nem vagy itt? (nem kötelező)']).setMaxLength(150)),
  ],
  handlers: { afk: setAfk },
  events: { [Events.MessageCreate]: onMessage },
  _internal: { onMessage, load },
};
