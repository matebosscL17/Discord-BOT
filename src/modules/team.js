// Csapat-statisztika a tulajoknak: ki mennyi ticketet zárt le / vett át, hány figyelmeztetést
// és más moderációs lépést csinált, mennyit írt és mennyit volt VC-ben.
const { EmbedBuilder, MessageFlags, PermissionFlagsBits, SlashCommandBuilder } = require('discord.js');
const settings = require('../../settings');
const config = require('../config');
const activity = require('../activity');
const { readJson } = require('../store');
const { choice, named, translator } = require('../i18n');
const { huNumber } = require('../welcomeImage');

const tr = translator({
  hu: {
    ownersOnly: 'Ezt csak a tulajok használhatják.',
    title: '🛡️ Csapat-statisztika · utolsó {days} nap',
    legend: '🎫 lezárt ticket · 🙋 átvett ticket · ⚠️ figyelmeztetés · 🔨 egyéb moderálás · 💬 üzenet · 🎙️ VC óra · 📅 aktív nap',
    inactive: '💤 Inaktív',
    noStaff: 'Nem találok csapattagokat. Állítsd be a csapat rangokat a vezérlőpulton (Emeletek és csapat).',
    footer: '{count} csapattag · rendezve a munka alapján',
    best: '🏆 Legaktívabb: {user}',
  },
  en: {
    ownersOnly: 'Only the owners can use this.',
    title: '🛡️ Team stats · last {days} days',
    legend: '🎫 tickets closed · 🙋 tickets claimed · ⚠️ warnings · 🔨 other mod actions · 💬 messages · 🎙️ voice hours · 📅 active days',
    inactive: '💤 Inactive',
    noStaff: 'No team members found. Set the team roles on the dashboard (Floors and team).',
    footer: '{count} team members · sorted by work done',
    best: '🏆 Most active: {user}',
  },
});

const isOwner = (member) => member.guild.ownerId === member.id
  || (settings.ownerRoleIds ?? []).some((id) => member.roles.cache.has(id));

// Csapat rangok: a vezérlőpulton megadottak, vagy ha nincs megadva, a ticket support rang és a mod/admin rang.
function staffRoleIds() {
  const set = settings.team?.staffRoleIds ?? [];
  if (set.length) return set;
  return [config.supportRoleId, settings.applications?.moderatorRoleId, settings.applications?.adminRoleId].filter(Boolean);
}

function collect(days) {
  const since = Date.now() - days * 86400000;
  const stats = {};
  const of = (id) => (stats[id] ??= { closed: 0, claimed: 0, warns: 0, mod: 0, messages: 0, voiceMinutes: 0, activeDays: 0 });
  for (const event of readJson('ticket-stats', { events: [] }).events) {
    if (event.time < since || !event.userId) continue;
    if (event.type === 'close' && !event.byOwner && !event.auto) of(event.userId).closed += 1;
    if (event.type === 'claim') of(event.userId).claimed += 1;
  }
  for (const item of readJson('mod-cases', { cases: [] }).cases) {
    if (item.time < since || !item.modId) continue;
    if (item.type === 'warn') of(item.modId).warns += 1;
    else of(item.modId).mod += 1;
  }
  for (const [id, sum] of Object.entries(activity.totals(days))) Object.assign(of(id), sum);
  return stats;
}

const score = (s) => s.closed * 10 + s.claimed * 5 + s.warns * 3 + s.mod * 3 + s.messages * 0.05 + s.voiceMinutes * 0.05;

async function teamStats(interaction) {
  const t = tr.user(interaction);
  if (!isOwner(interaction.member)) return void (await interaction.reply({ content: t('ownersOnly'), flags: MessageFlags.Ephemeral }));
  await interaction.deferReply({ flags: MessageFlags.Ephemeral });
  const days = interaction.options.getInteger('days') ?? 30;
  activity.flush();
  const roles = staffRoleIds();
  const members = await interaction.guild.members.fetch().catch(() => interaction.guild.members.cache);
  const staff = [...members.values()].filter((member) => !member.user.bot && roles.some((id) => member.roles.cache.has(id)));
  if (!staff.length) return void (await interaction.editReply(t('noStaff')));

  const stats = collect(days);
  const empty = { closed: 0, claimed: 0, warns: 0, mod: 0, messages: 0, voiceMinutes: 0, activeDays: 0 };
  const rows = staff.map((member) => ({ member, s: stats[member.id] ?? empty }))
    .sort((a, b) => score(b.s) - score(a.s));
  const lines = rows.slice(0, 25).map(({ member, s }, index) => {
    const tree = index === Math.min(rows.length, 25) - 1 ? '╰' : (index === 0 ? '╭' : '┊');
    const quiet = s.activeDays === 0 && s.closed + s.claimed + s.warns + s.mod === 0;
    return `${tree} <@${member.id}>${quiet ? ` · ${t('inactive')}` : ''}\n`
      + `┊ 🎫 ${s.closed} · 🙋 ${s.claimed} · ⚠️ ${s.warns} · 🔨 ${s.mod} · 💬 ${huNumber(s.messages)} · 🎙️ ${Math.round(s.voiceMinutes / 6) / 10} · 📅 ${s.activeDays}`;
  });
  const embed = new EmbedBuilder().setColor(0xa855f7)
    .setTitle(t('title', { days }))
    .setDescription(`${t('legend')}\n\n${lines.join('\n')}`.slice(0, 4096))
    .setFooter({ text: t('footer', { count: staff.length }) })
    .setTimestamp();
  if (score(rows[0].s) > 0) embed.addFields({ name: '\u200b', value: t('best', { user: `<@${rows[0].member.id}>` }) });
  await interaction.editReply({ embeds: [embed], allowedMentions: { parse: [] } });
}

module.exports = {
  commands: [
    named(new SlashCommandBuilder(), ['team-stats', 'Owners: how much each team member worked'],
      ['csapat-stat', 'Tulajok: melyik csapattag mennyit dolgozott'])
      .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
      .addIntegerOption((option) => named(option, ['days', 'Period'], ['idoszak', 'Időszak'])
        .addChoices(choice(7, 'Last 7 days', 'Utolsó 7 nap'), choice(30, 'Last 30 days', 'Utolsó 30 nap'), choice(90, 'Last 90 days', 'Utolsó 90 nap'))),
  ],
  handlers: { 'team-stats': teamStats },
  _internal: { collect, staffRoleIds, score },
};
