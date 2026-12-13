const { AttachmentBuilder, EmbedBuilder, Events, GatewayIntentBits } = require('discord.js');
const config = require('../config');
const settings = require('../../settings');
const { sendLog } = require('../utils');
const { pick, serverLang, translator } = require('../i18n');
const { welcomeImage, huNumber, enOrdinal } = require('../welcomeImage');

// Belépéskor a Discord nem árulja el a tag nyelvét, ezért ezek a szerver nyelvén jelennek meg.
const tr = translator({
  hu: {
    title: '👋 Üdv, {name}!',
    memberCount: 'Te vagy a(z) {count}. tag',
    rules: '📜 Mielőtt belevágsz, olvasd el a szabályokat: <#{channel}>',
    roles: '🪄 Válassz rangot: <#{channel}>',
    youAre: 'Te vagy a **#{count}.** tagunk.',
    accountAge: '📅 Fiók létrehozva',
    joinedAt: '🚪 Csatlakozott',
    joined: '📥 Új tag',
    left: '📤 Kilépett',
    goodbye: '👋 **{name}** elhagyta a szervert. Most {count} tagunk van.',
    newAccount: '⚠️ Új fiók (kevesebb mint 7 napos)',
  },
  en: {
    title: '👋 Welcome, {name}!',
    memberCount: 'You are member #{count}',
    rules: '📜 Before you jump in, please read the rules: <#{channel}>',
    roles: '🪄 Pick your roles: <#{channel}>',
    youAre: 'You are our **{count}** member.',
    accountAge: '📅 Account created',
    joinedAt: '🚪 Joined',
    joined: '📥 New member',
    left: '📤 Member left',
    goodbye: '👋 **{name}** left the server. We now have {count} members.',
    newAccount: '⚠️ New account (less than 7 days old)',
  },
});

const DAY_MS = 24 * 3600000;
const timestamp = (ms, style = 'R') => `<t:${Math.floor(ms / 1000)}:${style}>`;

async function welcomeChannel(guild) {
  if (!config.welcomeChannelId) return null;
  return guild.channels.fetch(config.welcomeChannelId).catch(() => null);
}

async function onJoin(member) {
  if (config.autoRoleId) {
    await member.roles.add(config.autoRoleId)
      .catch((error) => console.error('Nem sikerült alaprangot adni:', error.message));
  }

  const channel = await welcomeChannel(member.guild);
  if (channel) {
    const count = member.guild.memberCount;
    const name = member.displayName ?? member.user.username;
    const mention = `<@${member.id}>`;
    // Magyar és angol rész egymás alatt, mindkettő a saját szabály- és rangcsatorna hivatkozásával.
    const part = (lang, flag, vars) => {
      const T = tr.as(lang);
      const lines = [`${flag} ${pick(settings, 'welcomeMessage', lang).replace('{user}', mention)}`, T('youAre', vars)];
      if (settings.rulesChannelId) lines.push(T('rules', { channel: settings.rulesChannelId }));
      if (settings.rolesChannelId) lines.push(T('roles', { channel: settings.rolesChannelId }));
      return lines.join('\n');
    };
    const embed = new EmbedBuilder().setColor(settings.welcomeColor ?? settings.color)
      .setAuthor({ name: member.guild.name, iconURL: member.guild.iconURL?.() ?? undefined })
      .setTitle(`✧ ˚ ${tr.as('hu')('title', { name })} / ${tr.as('en')('title', { name }).replace('👋 ', '')} ˚ ✧`)
      .setDescription([
        part('hu', '🇭🇺', { count: huNumber(count) }),
        '',
        part('en', '🌐', { count: enOrdinal(count) }),
      ].join('\n'))
      .setThumbnail(member.user.displayAvatarURL())
      .addFields(
        { name: tr.server('accountAge'), value: timestamp(member.user.createdTimestamp), inline: true },
        { name: tr.server('joinedAt'), value: timestamp(member.joinedTimestamp ?? Date.now()), inline: true },
      )
      .setFooter({ text: `${member.guild.name} · ${huNumber(count)} tag / members` })
      .setTimestamp();

    const files = [];
    if (settings.welcomeImage !== false) {
      const png = await welcomeImage(name, count).catch((error) => {
        console.error('Nem sikerült elkészíteni az üdvözlő képet:', error.message);
        return null;
      });
      if (png) {
        files.push(new AttachmentBuilder(png, { name: 'welcome.png' }));
        embed.setImage('attachment://welcome.png');
      }
    }
    await channel.send({ content: mention, embeds: [embed], files, allowedMentions: { users: [member.id] } });
  }

  // A naplóban a friss fiókok külön jelzést kapnak, mert gyakran ilyenek a spam-fiókok.
  const isNew = Date.now() - member.user.createdTimestamp < 7 * DAY_MS;
  await sendLog(member.guild, {
    title: tr.server('joined'),
    description: [
      `<@${member.id}> (${member.user.username})`,
      `${tr.server('accountAge')}: ${timestamp(member.user.createdTimestamp)}`,
      isNew ? tr.server('newAccount') : null,
    ].filter(Boolean).join('\n'),
    color: isNew ? settings.warningColor : settings.successColor,
  });
}

async function onLeave(member) {
  if (settings.goodbyeMessage) {
    const channel = await welcomeChannel(member.guild);
    await channel?.send({
      content: tr.server('goodbye', { name: member.user.username, count: member.guild.memberCount }),
      allowedMentions: { parse: [] },
    });
  }
  await sendLog(member.guild, {
    title: tr.server('left'),
    description: `${member.user.username}${member.joinedTimestamp ? ` • ${tr.server('joinedAt')}: ${timestamp(member.joinedTimestamp)}` : ''}`,
    color: settings.warningColor,
  });
}

const enabled = () => Boolean(config.welcomeChannelId || config.autoRoleId);

module.exports = {
  intents: () => (enabled() ? [GatewayIntentBits.GuildMembers] : []),
  events: { [Events.GuildMemberAdd]: onJoin, [Events.GuildMemberRemove]: onLeave },
};
