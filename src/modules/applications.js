// Admin / moderátor jelentkezés.
// A tagok a panel gombjával jelentkeznek, a lapok a beállított (zárt) csatornába mennek.
// A lapokat csak a tulajok és az általuk megadott rangok láthatják és bírálhatják el.
const {
  ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder, Events, MessageFlags, ModalBuilder,
  PermissionFlagsBits, SlashCommandBuilder, TextInputBuilder, TextInputStyle,
} = require('discord.js');
const settings = require('../../settings');
const overrides = require('../overrides');
const { ephemeral, sendLog } = require('../utils');
const { readJson, writeJson } = require('../store');
const { langOf, named, translator } = require('../i18n');

const tr = translator({
  hu: {
    panelTitle: '📋 Csapat jelentkezés',
    panelBody: 'Szeretnél a csapat tagja lenni? Válaszd ki, mire jelentkezel, és töltsd ki az űrlapot. A tulajok hamarosan elbírálják.',
    moderator: 'Moderátor',
    admin: 'Admin',
    panelPosted: 'A jelentkezés panel kikerült.',
    modalTitle: '{position} jelentkezés',
    age: 'Hány éves vagy?',
    active: 'Naponta mennyi időt tudsz aktív lenni?',
    experience: 'Volt már tapasztalatod admin/modként?',
    why: 'Miért pont téged válasszunk?',
    situation: 'Mit tennél, ha valaki sértegetne másokat?',
    pending: 'Már van elbírálásra váró jelentkezésed.',
    cooldown: 'Legközelebb <t:{time}:R> jelentkezhetsz újra.',
    sent: '✅ Elküldtük a jelentkezésed! Az eredményről privát üzenetet kapsz.',
    notSet: 'A jelentkezések csatornája nincs beállítva. Szólj egy tulajnak!',
    disabled: 'A jelentkezések jelenleg ki vannak kapcsolva.',
    reviewTitle: '📋 {position} jelentkezés: {name}',
    applicant: '👤 Jelentkező',
    created: '📅 Fiók létrehozva',
    joined: '📥 Csatlakozott',
    accept: 'Elfogadás',
    reject: 'Elutasítás',
    viewersOnly: 'Ezt csak a tulajok és a lapokat látó rangok bírálhatják el.',
    rejectTitle: 'Elutasítás indoka',
    rejectReason: 'Indok (a jelentkező megkapja)',
    gone: 'Ez a jelentkezés már nem található.',
    decidedAccepted: '✅ Elfogadta: {user}',
    decidedRejected: '❌ Elutasította: {user}',
    dmAccepted: '🎉 Gratulálunk! A(z) **{guild}** szerveren elfogadták a **{position}** jelentkezésed!',
    dmRejected: 'A(z) **{guild}** szerveren sajnos elutasították a **{position}** jelentkezésed.',
    dmReason: 'Indok: {reason}',
    resultTitle: '🎉 Új csapattag! / New team member!',
    resultBody: '🇭🇺 {user} mostantól **{position}**! Gratulálunk! 🎉\n🌐 {user} is now a **{positionEn}**! Congrats! 🎉',
    logSent: '📋 Új jelentkezés: {position}',
    logAccepted: '📋 Elfogadott jelentkezés: {position}',
    logRejected: '📋 Elutasított jelentkezés: {position}',
    logBody: '**Jelentkező:** <@{user}>\n**Elbírálta:** <@{staff}>',
    ownersOnly: 'Ezt csak a tulajok használhatják.',
    viewerAdded: '✅ A(z) {role} rang mostantól látja a jelentkezési lapokat.',
    viewerRemoved: '🗑️ A(z) {role} rang már nem látja a jelentkezési lapokat.',
    viewerList: '👀 **A lapokat látják:** tulajok{list}',
    syncFailed: '⚠️ Nem tudtam beállítani a csatorna jogait. Kell a botnak a **Csatornák kezelése** és **Jogosultságok kezelése** jog.',
  },
  en: {
    panelTitle: '📋 Team application',
    panelBody: 'Want to join the team? Choose what you are applying for and fill in the form. The owners will review it soon.',
    moderator: 'Moderator',
    admin: 'Admin',
    panelPosted: 'The application panel has been posted.',
    modalTitle: '{position} application',
    age: 'How old are you?',
    active: 'How much time can you be active daily?',
    experience: 'Any experience as an admin or mod?',
    why: 'Why should we choose you?',
    situation: 'What would you do if someone insulted others?',
    pending: 'You already have an application waiting for review.',
    cooldown: 'You can apply again <t:{time}:R>.',
    sent: '✅ Your application was sent! You will get a DM about the result.',
    notSet: 'The applications channel is not set. Tell an owner!',
    disabled: 'Applications are currently turned off.',
    reviewTitle: '📋 {position} application: {name}',
    applicant: '👤 Applicant',
    created: '📅 Account created',
    joined: '📥 Joined',
    accept: 'Accept',
    reject: 'Reject',
    viewersOnly: 'Only the owners and roles that can see the applications can review this.',
    rejectTitle: 'Reason for rejection',
    rejectReason: 'Reason (sent to the applicant)',
    gone: 'This application can no longer be found.',
    decidedAccepted: '✅ Accepted by {user}',
    decidedRejected: '❌ Rejected by {user}',
    dmAccepted: '🎉 Congratulations! Your **{position}** application on **{guild}** was accepted!',
    dmRejected: 'Unfortunately your **{position}** application on **{guild}** was rejected.',
    dmReason: 'Reason: {reason}',
    resultTitle: '🎉 Új csapattag! / New team member!',
    resultBody: '🇭🇺 {user} mostantól **{position}**! Gratulálunk! 🎉\n🌐 {user} is now a **{positionEn}**! Congrats! 🎉',
    logSent: '📋 New application: {position}',
    logAccepted: '📋 Application accepted: {position}',
    logRejected: '📋 Application rejected: {position}',
    logBody: '**Applicant:** <@{user}>\n**Reviewed by:** <@{staff}>',
    ownersOnly: 'Only the owners can use this.',
    viewerAdded: '✅ The {role} role can now see the applications.',
    viewerRemoved: '🗑️ The {role} role can no longer see the applications.',
    viewerList: '👀 **Can see the applications:** owners{list}',
    syncFailed: '⚠️ I could not set the channel permissions. The bot needs **Manage Channels** and **Manage Permissions**.',
  },
});

const cfg = () => settings.applications ?? {};
const enabled = () => cfg().enabled !== false;
const POSITIONS = {
  moderator: { emoji: '🛡️', roleKey: 'moderatorRoleId' },
  admin: { emoji: '👑', roleKey: 'adminRoleId' },
};
const FILE = 'applications';
const load = () => readJson(FILE, { pending: {}, lastRejected: {}, managedRoles: [] });
const save = (data) => writeJson(FILE, data);
const viewerRoles = () => (Array.isArray(cfg().viewerRoleIds) ? cfg().viewerRoleIds : []);

const isOwner = (member) => member.guild.ownerId === member.id
  || (settings.ownerRoleIds ?? []).some((id) => member.roles.cache.has(id));
const canReview = (member) => isOwner(member) || viewerRoles().some((id) => member.roles.cache.has(id));

function readField(interaction, id) {
  try {
    return interaction.fields.getTextInputValue(id).trim();
  } catch {
    return '';
  }
}

// A lapok csatornája: @everyone nem látja, csak a tulaj rangok, a megadott rangok és a bot.
async function syncChannel(guild) {
  if (!cfg().channelId) return true;
  const channel = await guild.channels.fetch(cfg().channelId).catch(() => null);
  if (!channel?.permissionOverwrites) return false;
  const view = { ViewChannel: true, ReadMessageHistory: true };
  const allowed = [...new Set([...(settings.ownerRoleIds ?? []), ...viewerRoles()])].filter((id) => guild.roles.cache.has(id));
  const data = load();
  try {
    await channel.permissionOverwrites.edit(guild.roles.everyone, { ViewChannel: false }, { reason: 'Jelentkezési lapok' });
    await channel.permissionOverwrites.edit(guild.members.me, { ...view, SendMessages: true, EmbedLinks: true }, { reason: 'Jelentkezési lapok' });
    for (const id of allowed) await channel.permissionOverwrites.edit(id, view, { reason: 'Jelentkezési lapok: látja' });
    // Azokat a rangokat, amiket korábban a bot engedett be, de már nincsenek a listán, kiveszi.
    for (const id of data.managedRoles.filter((roleId) => !allowed.includes(roleId))) {
      await channel.permissionOverwrites.delete(id, 'Jelentkezési lapok: már nem látja').catch(() => {});
    }
  } catch (error) {
    console.error('Jelentkezések: nem sikerült beállítani a csatorna jogait:', error.message);
    return false;
  }
  data.managedRoles = allowed;
  save(data);
  return true;
}

async function postPanel(interaction) {
  const t = tr.user(interaction);
  if (!enabled()) return void (await interaction.reply(ephemeral(t('disabled'))));
  const hu = tr.as('hu');
  const en = tr.as('en');
  const embed = new EmbedBuilder().setColor(0xa855f7)
    .setTitle(`${hu('panelTitle')} / ${en('panelTitle').replace('📋 ', '')}`)
    .setDescription(`🇭🇺 ${hu('panelBody')}\n\n🌐 ${en('panelBody')}`);
  const row = new ActionRowBuilder().addComponents(
    ...Object.entries(POSITIONS).map(([id, position]) => new ButtonBuilder().setCustomId(`app:apply:${id}`)
      .setLabel(hu(id) === en(id) ? hu(id) : `${hu(id)} / ${en(id)}`).setEmoji({ name: position.emoji })
      .setStyle(id === 'admin' ? ButtonStyle.Danger : ButtonStyle.Primary)),
  );
  await interaction.channel.send({ embeds: [embed], components: [row] });
  await interaction.reply(ephemeral(t('panelPosted')));
}

async function showForm(interaction, [position]) {
  const t = tr.user(interaction);
  if (!enabled()) return void (await interaction.reply(ephemeral(t('disabled'))));
  if (!POSITIONS[position]) return;
  const data = load();
  if (Object.values(data.pending).some((app) => app.userId === interaction.user.id)) {
    return void (await interaction.reply(ephemeral(t('pending'))));
  }
  const waitUntil = (data.lastRejected[interaction.user.id] ?? 0) + (Number(cfg().cooldownDays) || 0) * 86400000;
  if (waitUntil > Date.now()) {
    return void (await interaction.reply(ephemeral(t('cooldown', { time: Math.floor(waitUntil / 1000) }))));
  }
  const field = (id, style, max, required = true) => new ActionRowBuilder().addComponents(
    new TextInputBuilder().setCustomId(id).setLabel(t(id).slice(0, 45)).setStyle(style).setMaxLength(max).setRequired(required),
  );
  await interaction.showModal(new ModalBuilder().setCustomId(`app:form:${position}`)
    .setTitle(t('modalTitle', { position: t(position) }).slice(0, 45))
    .addComponents(
      field('age', TextInputStyle.Short, 3),
      field('active', TextInputStyle.Short, 100),
      field('experience', TextInputStyle.Paragraph, 600),
      field('why', TextInputStyle.Paragraph, 800),
      field('situation', TextInputStyle.Paragraph, 600),
    ));
}

const reviewButtons = (id, disabled = false) => {
  const T = tr.server;
  return new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId(`app:accept:${id}`).setLabel(T('accept')).setEmoji({ name: '✅' }).setStyle(ButtonStyle.Success).setDisabled(disabled),
    new ButtonBuilder().setCustomId(`app:reject:${id}`).setLabel(T('reject')).setEmoji({ name: '❌' }).setStyle(ButtonStyle.Danger).setDisabled(disabled),
  );
};

async function submitForm(interaction, [position]) {
  const t = tr.user(interaction);
  await interaction.deferReply({ flags: MessageFlags.Ephemeral });
  const data = load();
  if (Object.values(data.pending).some((app) => app.userId === interaction.user.id)) {
    return void (await interaction.editReply(t('pending')));
  }
  const channel = cfg().channelId ? await interaction.guild.channels.fetch(cfg().channelId).catch(() => null) : null;
  if (!channel) return void (await interaction.editReply(t('notSet')));

  const answers = Object.fromEntries(['age', 'active', 'experience', 'why', 'situation'].map((key) => [key, readField(interaction, key)]));
  const id = `${Date.now().toString(36)}${interaction.user.id.slice(-4)}`;
  const T = tr.server;
  const ts = (ms) => `<t:${Math.floor(ms / 1000)}:D> (<t:${Math.floor(ms / 1000)}:R>)`;
  const embed = new EmbedBuilder().setColor(position === 'admin' ? 0xdb2777 : 0xa855f7)
    .setTitle(T('reviewTitle', { position: `${POSITIONS[position].emoji} ${T(position)}`, name: interaction.member.displayName }))
    .setThumbnail(interaction.user.displayAvatarURL())
    .addFields(
      { name: T('applicant'), value: `<@${interaction.user.id}>`, inline: true },
      { name: T('created'), value: ts(interaction.user.createdTimestamp), inline: true },
      { name: T('joined'), value: ts(interaction.member.joinedTimestamp ?? Date.now()), inline: true },
      ...['age', 'active', 'experience', 'why', 'situation'].map((key) => ({
        name: `╰ ${T(key)}`, value: (answers[key] || '–').slice(0, 1024),
      })),
    )
    .setFooter({ text: `ID: ${id}` })
    .setTimestamp();
  await channel.send({ embeds: [embed], components: [reviewButtons(id)], allowedMentions: { parse: [] } });

  data.pending[id] = { userId: interaction.user.id, position, lang: langOf(interaction.locale), at: Date.now() };
  save(data);
  await interaction.editReply(t('sent'));
  await sendLog(interaction.guild, {
    title: T('logSent', { position: T(position) }),
    description: `<@${interaction.user.id}> → <#${channel.id}>`,
    color: 0xa855f7,
  });
}

async function closeReview(interaction, text, color) {
  const embed = EmbedBuilder.from(interaction.message.embeds[0]).setColor(color).setFooter({ text });
  await interaction.message.edit({ embeds: [embed], components: [] }).catch(() => {});
}

async function accept(interaction, [id]) {
  const t = tr.user(interaction);
  if (!canReview(interaction.member)) return void (await interaction.reply(ephemeral(t('viewersOnly'))));
  const data = load();
  const app = data.pending[id];
  if (!app) return void (await interaction.reply(ephemeral(t('gone'))));
  await interaction.deferUpdate();
  delete data.pending[id];
  delete data.lastRejected[app.userId];
  save(data);

  const T = tr.server;
  const roleId = cfg()[POSITIONS[app.position].roleKey];
  const member = await interaction.guild.members.fetch(app.userId).catch(() => null);
  if (roleId && member) await member.roles.add(roleId, `${T(app.position)} jelentkezés elfogadva`).catch(() => {});

  await closeReview(interaction, T('decidedAccepted', { user: interaction.user.username }), settings.successColor ?? 0x22c55e);
  const U = tr.as(app.lang);
  await interaction.client.users.send(app.userId, U('dmAccepted', { guild: interaction.guild.name, position: U(app.position) })).catch(() => {});

  if (cfg().resultsChannelId) {
    const results = await interaction.guild.channels.fetch(cfg().resultsChannelId).catch(() => null);
    await results?.send({
      embeds: [new EmbedBuilder().setColor(0xa855f7).setTitle(T('resultTitle'))
        .setDescription(T('resultBody', { user: `<@${app.userId}>`, position: tr.as('hu')(app.position), positionEn: tr.as('en')(app.position) }))
        .setThumbnail(member?.user.displayAvatarURL() ?? null)],
      allowedMentions: { users: [app.userId] },
    }).catch(() => {});
  }
  await sendLog(interaction.guild, {
    title: T('logAccepted', { position: T(app.position) }),
    description: T('logBody', { user: app.userId, staff: interaction.user.id }),
    color: settings.successColor,
  });
}

async function showReject(interaction, [id]) {
  const t = tr.user(interaction);
  if (!canReview(interaction.member)) return void (await interaction.reply(ephemeral(t('viewersOnly'))));
  await interaction.showModal(new ModalBuilder().setCustomId(`app:reject-modal:${id}`).setTitle(t('rejectTitle'))
    .addComponents(new ActionRowBuilder().addComponents(
      new TextInputBuilder().setCustomId('reason').setLabel(t('rejectReason')).setStyle(TextInputStyle.Paragraph)
        .setRequired(false).setMaxLength(500),
    )));
}

async function reject(interaction, [id]) {
  const t = tr.user(interaction);
  if (!canReview(interaction.member)) return void (await interaction.reply(ephemeral(t('viewersOnly'))));
  const data = load();
  const app = data.pending[id];
  if (!app) return void (await interaction.reply(ephemeral(t('gone'))));
  await interaction.deferUpdate();
  const reason = readField(interaction, 'reason');
  delete data.pending[id];
  data.lastRejected[app.userId] = Date.now();
  save(data);

  const T = tr.server;
  await closeReview(interaction, T('decidedRejected', { user: interaction.user.username }) + (reason ? ` • ${reason}` : ''), settings.errorColor ?? 0xef4444);
  const U = tr.as(app.lang);
  const lines = [U('dmRejected', { guild: interaction.guild.name, position: U(app.position) })];
  if (reason) lines.push(U('dmReason', { reason }));
  await interaction.client.users.send(app.userId, lines.join('\n')).catch(() => {});
  await sendLog(interaction.guild, {
    title: T('logRejected', { position: T(app.position) }),
    description: T('logBody', { user: app.userId, staff: interaction.user.id }),
    color: settings.errorColor,
  });
}

// Tulajok: rang hozzáadása / elvétele, aki láthatja a lapokat. A vezérlőpulton is látszik.
async function changeViewers(interaction, add) {
  const t = tr.user(interaction);
  if (!isOwner(interaction.member)) return void (await interaction.reply(ephemeral(t('ownersOnly'))));
  const role = interaction.options.getRole('role', true);
  const list = viewerRoles().filter((id) => id !== role.id);
  if (add) list.push(role.id);
  settings.applications = { ...cfg(), viewerRoleIds: list };
  overrides.setValues({ 'applications.viewerRoleIds': list });
  await interaction.deferReply({ flags: MessageFlags.Ephemeral });
  const ok = await syncChannel(interaction.guild);
  const listText = list.length ? `, ${list.map((id) => `<@&${id}>`).join(', ')}` : '';
  await interaction.editReply({
    content: [t(add ? 'viewerAdded' : 'viewerRemoved', { role: `<@&${role.id}>` }), t('viewerList', { list: listText }), ok ? '' : t('syncFailed')].filter(Boolean).join('\n'),
    allowedMentions: { parse: [] },
  });
}

const roleOption = (option) => named(option, ['role', 'The role'], ['rang', 'A rang']).setRequired(true);

module.exports = {
  commands: [
    named(new SlashCommandBuilder(), ['application-panel', 'Post the admin / moderator application panel'],
      ['jelentkezes-panel', 'Kirakja az admin / moderátor jelentkezés panelt'])
      .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
    named(new SlashCommandBuilder(), ['applications-viewer-add', 'Owners: let a role see the applications'],
      ['lapok-latja', 'Tulajok: egy rang láthatja a jelentkezési lapokat'])
      .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
      .addRoleOption(roleOption),
    named(new SlashCommandBuilder(), ['applications-viewer-remove', 'Owners: a role can no longer see the applications'],
      ['lapok-nem-latja', 'Tulajok: egy rang már nem láthatja a jelentkezési lapokat'])
      .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
      .addRoleOption(roleOption),
  ],
  handlers: {
    'application-panel': postPanel,
    'applications-viewer-add': (interaction) => changeViewers(interaction, true),
    'applications-viewer-remove': (interaction) => changeViewers(interaction, false),
    'app:apply': showForm,
    'app:form': submitForm,
    'app:accept': accept,
    'app:reject': showReject,
    'app:reject-modal': reject,
  },
  events: {
    [Events.ClientReady]: async (client) => {
      const guild = client.guilds.cache.get(require('../config').guildId);
      if (guild && enabled()) await syncChannel(guild);
    },
  },
  _internal: { syncChannel, canReview, isOwner },
};
