const {
  ActionRowBuilder, AttachmentBuilder, ButtonBuilder, ButtonStyle, ChannelType, EmbedBuilder, Events, GatewayIntentBits,
  MessageFlags, ModalBuilder, PermissionFlagsBits, SlashCommandBuilder, TextInputBuilder, TextInputStyle,
} = require('discord.js');
const config = require('../config');
const settings = require('../../settings');
const { notify } = require('../notify');
const { ephemeral, sendLog } = require('../utils');
const { readJson, writeJson } = require('../store');
const fs = require('node:fs');
const path = require('node:path');
const { langOf, named, translator } = require('../i18n');

const tr = translator({
  hu: {
    panelTitle: '🤝 Partnerség',
    panelBody: 'Szeretnéd, hogy a szervered a partnereink között legyen? Kattints a gombra, töltsd ki az űrlapot, és a csapat hamarosan elbírálja.',
    request: 'Partnerség kérése',
    panelPosted: 'A partner panel kikerült.',
    modalTitle: 'Partnerség kérése',
    invite: 'A szervered meghívó linkje',
    inviteHint: 'https://discord.gg/...',
    description: 'Mutasd be pár mondatban a szervered',
    reason: 'Miért szeretnél partner lenni?',
    badInvite: 'Ez nem érvényes vagy lejárt Discord meghívó. Adj meg egy lejárat nélküli meghívót (https://discord.gg/...).',
    tooSmall: 'A partnerséghez legalább {min} tag kell a szerveren (most kb. {count}).',
    ownServer: 'A saját szerverünkkel nem lehet partnerséget kötni. 😄',
    pending: 'Már van elbírálásra váró kérelmed.',
    already: 'Ez a szerver már a partnereink között van.',
    sent: '✅ Elküldtük a kérelmed, a csapat hamarosan elbírálja. Az eredményről privát üzenetet kapsz.',
    reviewTitle: '🤝 Új partnerkérelem: {name}',
    requester: '👤 Kérelmező',
    members: '👥 Tagok',
    online: '🟢 Online',
    inviteField: '🔗 Meghívó',
    about: '📝 Bemutatkozás',
    why: '💬 Miért',
    accept: 'Elfogadás',
    reject: 'Elutasítás',
    staffOnly: 'Ezt csak a csapat bírálhatja el.',
    rejectTitle: 'Elutasítás indoka',
    rejectReason: 'Indok (a kérelmező megkapja)',
    notSet: 'A partnerek csatornája nincs beállítva (settings.js: partners.channelId).',
    decidedAccepted: '✅ Elfogadta: <@{user}>',
    decidedRejected: '❌ Elutasította: <@{user}>',
    gone: 'Ez a kérelem már nem található.',
    partnerTitle: '🤝 {name}',
    join: 'Csatlakozás',
    partnerSince: 'Partner óta',
    dmAccepted: '🎉 A(z) **{name}** partnerkérelmedet elfogadtuk a(z) **{guild}** szerveren! Köszönjük!',
    dmAskText: '🎉 **Elfogadtuk a(z) {name} partnerkérelmét a(z) {guild} szerveren!**\nKérlek, küldd el ide, ebbe a privát beszélgetésbe a **partner szövegedet** (a szervered hirdetését). A bot kirakja a partner csatornába, a szervered képével együtt.',
    textPosted: '✅ Kész! A partner szöveged kikerült: {link}',
    textTooShort: 'Ez túl rövid. Küldd el a teljes partner szöveget egy üzenetben.',
    textExpired: 'Lejárt a 7 nap a partner szöveg elküldésére. Kérj új partnerséget a szerveren.',
    textNoForum: 'Most nem tudom kirakni a szöveged, mert nincs beállítva a partner csatorna. Szóltam a csapatnak, próbáld újra később.',
    textFailed: 'Hiba történt a kirakáskor. Próbáld újra kicsit később, vagy szólj a csapatnak.',
    dmClosed: '<@{user}> (**{name}**) partnerségét elfogadtuk, de zárva vannak a privát üzenetei, így nem tudtam elkérni a partner szöveget. Kérd meg, hogy nyissa meg a privát üzeneteket, és írjon a botnak.',
    logPosted: '🤝 Partner szöveg kirakva: {name}',
    ourTextIntro: '🤝 **Kérlek, rakd ki te is a mi partner szövegünket a szerveredre!** Itt van alatta egy külön üzenetben: nyomd hosszan, és válaszd a **Szöveg másolása** lehetőséget (gépen: jobb klikk → Szöveg másolása), majd illeszd be. Így a **, *, # jelek is megmaradnak, és ugyanígy fog kinézni. Fájlban is csatoltam. Köszönjük! 💜',
    dmRejected: 'A(z) **{name}** partnerkérelmedet sajnos elutasítottuk a(z) **{guild}** szerveren.',
    dmReason: 'Indok: {reason}',
    listTitle: '🤝 Partnereink ({count})',
    listEmpty: 'Még nincs partnerünk.',
    removed: '🗑️ {name} lekerült a partnerek közül.',
    notFound: 'Nincs ilyen nevű partner.',
    logAccepted: '🤝 Új partner: {name}',
    logRejected: '🤝 Elutasított partnerkérelem: {name}',
    logBody: '**Kérelmező:** <@{user}>\n**Elbírálta:** <@{staff}>',
    disabled: 'A partnerrendszer ki van kapcsolva a settings.js fájlban.',
  },
  en: {
    panelTitle: '🤝 Partnership',
    panelBody: 'Would you like your server to be one of our partners? Click the button, fill in the form, and the team will review it soon.',
    request: 'Request partnership',
    panelPosted: 'The partner panel has been posted.',
    modalTitle: 'Partnership request',
    invite: "Your server's invite link",
    inviteHint: 'https://discord.gg/...',
    description: 'Describe your server in a few sentences',
    reason: 'Why do you want to partner?',
    badInvite: 'This Discord invite is invalid or expired. Give an invite that never expires (https://discord.gg/...).',
    tooSmall: 'Partnership needs at least {min} members on the server (now about {count}).',
    ownServer: 'You cannot partner with our own server. 😄',
    pending: 'You already have a request waiting for review.',
    already: 'This server is already one of our partners.',
    sent: '✅ Your request was sent, the team will review it soon. You will get a DM about the result.',
    reviewTitle: '🤝 New partner request: {name}',
    requester: '👤 Requested by',
    members: '👥 Members',
    online: '🟢 Online',
    inviteField: '🔗 Invite',
    about: '📝 About',
    why: '💬 Why',
    accept: 'Accept',
    reject: 'Reject',
    staffOnly: 'Only the team can review this.',
    rejectTitle: 'Reason for rejection',
    rejectReason: 'Reason (sent to the requester)',
    notSet: 'The partners channel is not set (settings.js: partners.channelId).',
    decidedAccepted: '✅ Accepted by <@{user}>',
    decidedRejected: '❌ Rejected by <@{user}>',
    gone: 'This request can no longer be found.',
    partnerTitle: '🤝 {name}',
    join: 'Join',
    partnerSince: 'Partner since',
    dmAccepted: '🎉 Your partner request for **{name}** was accepted on **{guild}**! Thank you!',
    dmAskText: '🎉 **Your partner request for {name} was accepted on {guild}!**\nPlease send your **partner text** (your server ad) here, in this DM. The bot will post it in the partners channel, together with your server picture.',
    textPosted: '✅ Done! Your partner text was posted: {link}',
    textTooShort: 'That is too short. Send the full partner text in one message.',
    textExpired: 'The 7 days to send your partner text are over. Please request a new partnership on the server.',
    textNoForum: 'I cannot post your text right now because the partners channel is not set. I told the team, please try again later.',
    textFailed: 'Something went wrong while posting. Please try again a bit later or tell the team.',
    dmClosed: 'The partnership of <@{user}> (**{name}**) was accepted, but their DMs are closed, so I could not ask for the partner text. Ask them to open DMs and write to the bot.',
    logPosted: '🤝 Partner text posted: {name}',
    ourTextIntro: '🤝 **Please post our partner text on your server too!** It is right below in a separate message: long-press it and choose **Copy Text** (desktop: right-click → Copy Text), then paste it. That way the **, *, # marks stay and it looks exactly the same. It is also attached as a file. Thank you! 💜',
    dmRejected: 'Unfortunately your partner request for **{name}** was rejected on **{guild}**.',
    dmReason: 'Reason: {reason}',
    listTitle: '🤝 Our partners ({count})',
    listEmpty: 'We have no partners yet.',
    removed: '🗑️ {name} was removed from the partners.',
    notFound: 'There is no partner with that name.',
    logAccepted: '🤝 New partner: {name}',
    logRejected: '🤝 Partner request rejected: {name}',
    logBody: '**Requested by:** <@{user}>\n**Reviewed by:** <@{staff}>',
    disabled: 'The partner system is turned off in settings.js.',
  },
});

const partnerSettings = settings.partners ?? {};
const enabled = () => partnerSettings.enabled !== false;
const FILE = 'partners';
const load = () => readJson(FILE, { requests: {}, partners: [] });
const save = (data) => writeJson(FILE, data);

const isStaff = (interaction) => interaction.member.roles.cache.has(config.supportRoleId)
  || interaction.memberPermissions.has(PermissionFlagsBits.ManageGuild);

// Meghívókód kiolvasása: discord.gg/abc, discord.com/invite/abc vagy csak abc.
function inviteCode(text) {
  const value = String(text ?? '').trim();
  const match = value.match(/(?:discord(?:app)?\.com\/invite|discord\.gg)\/([\w-]{2,32})/i);
  if (match) return match[1];
  return /^[\w-]{2,32}$/.test(value) ? value : null;
}

function readField(interaction, id) {
  try {
    return interaction.fields.getTextInputValue(id).trim();
  } catch {
    return '';
  }
}

async function postPanel(interaction) {
  const t = tr.user(interaction);
  if (!enabled()) return void (await interaction.reply(ephemeral(t('disabled'))));
  // A panel magyarul és angolul is kiírja a szöveget, egymás alatt.
  await interaction.channel.send(panelMessage());
  await interaction.reply(ephemeral(t('panelPosted')));
}

function panelMessage() {
  const hu = tr.as('hu');
  const en = tr.as('en');
  const embed = new EmbedBuilder().setColor(settings.color)
    .setTitle(`${hu('panelTitle')} / ${en('panelTitle').replace('🤝 ', '')}`)
    .setDescription(`🇭🇺 ${hu('panelBody')}\n\n🌐 ${en('panelBody')}`);
  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('partner:request').setLabel(`${hu('request')} / ${en('request')}`).setEmoji({ name: '🤝' }).setStyle(ButtonStyle.Primary),
  );
  return { embeds: [embed], components: [row] };
}

async function showRequestModal(interaction) {
  const t = tr.user(interaction);
  if (!enabled()) return void (await interaction.reply(ephemeral(t('disabled'))));
  if (Object.values(load().requests).some((request) => request.userId === interaction.user.id)) {
    return void (await interaction.reply(ephemeral(t('pending'))));
  }
  const field = (id, label, style, max, placeholder) => {
    const input = new TextInputBuilder().setCustomId(id).setLabel(label).setStyle(style).setMaxLength(max).setRequired(true);
    if (placeholder) input.setPlaceholder(placeholder);
    return new ActionRowBuilder().addComponents(input);
  };
  await interaction.showModal(new ModalBuilder().setCustomId('partner:modal').setTitle(t('modalTitle')).addComponents(
    field('invite', t('invite'), TextInputStyle.Short, 100, t('inviteHint')),
    field('description', t('description'), TextInputStyle.Paragraph, 1000),
    field('reason', t('reason'), TextInputStyle.Paragraph, 500),
  ));
}

async function submitRequest(interaction) {
  const t = tr.user(interaction);
  await interaction.deferReply({ flags: MessageFlags.Ephemeral });
  const data = load();
  if (Object.values(data.requests).some((request) => request.userId === interaction.user.id)) {
    return void (await interaction.editReply(t('pending')));
  }

  // A meghívót a bot ellenőrzi: létezik-e, és melyik szerveré.
  const code = inviteCode(readField(interaction, 'invite'));
  const invite = code ? await interaction.client.fetchInvite(code).catch(() => null) : null;
  if (!invite?.guild) return void (await interaction.editReply(t('badInvite')));
  if (invite.guild.id === interaction.guild.id) return void (await interaction.editReply(t('ownServer')));
  if (data.partners.some((partner) => partner.guildId === invite.guild.id)) return void (await interaction.editReply(t('already')));
  const memberCount = invite.memberCount ?? invite.approximateMemberCount ?? 0;
  if (partnerSettings.minMembers && memberCount < partnerSettings.minMembers) {
    return void (await interaction.editReply(t('tooSmall', { min: partnerSettings.minMembers, count: memberCount })));
  }

  const reviewChannel = await interaction.guild.channels
    .fetch(partnerSettings.reviewChannelId || config.logChannelId).catch(() => null);
  if (!reviewChannel) return void (await interaction.editReply(t('notSet')));

  const request = {
    userId: interaction.user.id,
    guildId: invite.guild.id,
    name: invite.guild.name,
    icon: invite.guild.iconURL?.({ size: 256 }) ?? null,
    invite: `https://discord.gg/${invite.code}`,
    members: memberCount,
    online: invite.presenceCount ?? invite.approximatePresenceCount ?? 0,
    description: readField(interaction, 'description'),
    reason: readField(interaction, 'reason'),
    lang: langOf(interaction.locale),
    at: Date.now(),
  };

  // Az elbíráló kártya a szerver nyelvén, mert a csapatnak szól.
  const T = tr.server;
  const embed = new EmbedBuilder().setColor(settings.warningColor)
    .setTitle(T('reviewTitle', { name: request.name }))
    .setThumbnail(request.icon)
    .addFields(
      { name: T('requester'), value: `<@${request.userId}>`, inline: true },
      { name: T('members'), value: String(request.members), inline: true },
      { name: T('online'), value: String(request.online), inline: true },
      { name: T('inviteField'), value: request.invite },
      { name: T('about'), value: request.description.slice(0, 1024) },
      { name: T('why'), value: request.reason.slice(0, 1024) },
    )
    .setTimestamp();
  const id = `${Date.now().toString(36)}${interaction.user.id.slice(-4)}`;
  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId(`partner:accept:${id}`).setLabel(T('accept')).setEmoji({ name: '✅' }).setStyle(ButtonStyle.Success),
    new ButtonBuilder().setCustomId(`partner:reject:${id}`).setLabel(T('reject')).setEmoji({ name: '❌' }).setStyle(ButtonStyle.Danger),
  );
  const reviewMessage = await reviewChannel.send({ embeds: [embed], components: [row], allowedMentions: { parse: [] } });
  request.reviewChannelId = reviewChannel.id;
  request.reviewMessageId = reviewMessage.id;

  data.requests[id] = request;
  save(data);
  await interaction.editReply(t('sent'));
  notify('partners', '🤝 Új partnerkérelem', `${interaction.user.username} • ${request.guildName ?? request.name ?? ''}`.trim(), { tags: ['handshake'], priority: 4 });
}

async function notifyRequester(client, request, lines) {
  await client.users.send(request.userId, { content: lines.join('\n'), allowedMentions: { parse: [] } }).catch(() => {});
}

async function closeReview(interaction, text) {
  const embed = EmbedBuilder.from(interaction.message.embeds[0]).setColor(settings.color).setFooter({ text });
  await interaction.message.edit({ embeds: [embed], components: [] }).catch(() => {});
}

// Elfogadás magja: Discord gombról és a vezérlőpultról is ezt hívja. staffId = ki fogadta el.
async function acceptRequest(guild, id, staffId, staffName) {
  const data = load();
  const request = data.requests[id];
  if (!request) return 'gone';
  const channel = partnerSettings.channelId ? await guild.channels.fetch(partnerSettings.channelId).catch(() => null) : null;
  const forum = await forumChannel(guild);
  if (!channel && !forum) return 'notSet';

  // A partnerkártya a szerver nyelvén, mert mindenki látja.
  const T = tr.server;
  const card = new EmbedBuilder().setColor(settings.color)
    .setTitle(T('partnerTitle', { name: request.name }))
    .setDescription(request.description)
    .setThumbnail(request.icon)
    .addFields({ name: T('members'), value: String(request.members), inline: true })
    .setFooter({ text: T('partnerSince') })
    .setTimestamp();
  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setLabel(T('join')).setEmoji({ name: '🔗' }).setStyle(ButtonStyle.Link).setURL(request.invite),
  );
  // Szöveges csatornába rögtön kikerül a kártya. Fórum csatornába a partner saját szövege kerül, amit privátban küld.
  const message = channel?.type === ChannelType.GuildText || channel?.type === ChannelType.GuildAnnouncement
    ? await channel.send({ embeds: [card], components: [row], allowedMentions: { parse: [] } }).catch(() => null) : null;

  if (partnerSettings.roleId) {
    const member = await guild.members.fetch(request.userId).catch(() => null);
    await member?.roles.add(partnerSettings.roleId, 'Partner').catch(() => {});
  }
  data.partners.push({
    guildId: request.guildId, name: request.name, invite: request.invite, userId: request.userId,
    icon: request.icon, members: request.members, description: request.description,
    messageId: message?.id ?? null, channelId: message ? channel.id : null, at: Date.now(),
  });
  delete data.requests[id];
  // Privátban elkérjük a partner szöveget (7 napig várjuk).
  if (forum) {
    data.awaiting = data.awaiting ?? {};
    data.awaiting[request.userId] = { guildId: request.guildId, until: Date.now() + 7 * 86400000 };
  }
  save(data);

  await markReview(guild, request, tr.server('decidedAccepted', { user: staffId }).replace(/<@\d+>/, staffName), settings.successColor);
  const askText = forum
    ? [tr.as('hu')('dmAskText', { name: request.name, guild: guild.name }), '', tr.as('en')('dmAskText', { name: request.name, guild: guild.name }), '', '-# ⏳ 7 nap / 7 days']
    : [tr.as(request.lang)('dmAccepted', { name: request.name, guild: guild.name })];
  const delivered = await guild.client.users.send(request.userId, { content: askText.join('\n'), allowedMentions: { parse: [] } }).then(() => true).catch(() => false);
  if (!delivered && forum) {
    await sendLog(guild, { title: '⚠️ Partner: nem tudtam privát üzenetet küldeni', description: tr.server('dmClosed', { user: request.userId, name: request.name }), color: settings.warningColor });
  }
  await sendLog(guild, {
    title: tr.server('logAccepted', { name: request.name }),
    description: tr.server('logBody', { user: request.userId, staff: staffId }),
    color: settings.successColor,
  });
  return null;
}

async function rejectRequest(guild, id, staffId, staffName, reason) {
  const data = load();
  const request = data.requests[id];
  if (!request) return 'gone';
  delete data.requests[id];
  save(data);
  await markReview(guild, request, tr.server('decidedRejected', { user: staffId }).replace(/<@\d+>/, staffName) + (reason ? ` • ${reason}` : ''), settings.errorColor);
  const T = tr.as(request.lang);
  const lines = [T('dmRejected', { name: request.name, guild: guild.name })];
  if (reason) lines.push(T('dmReason', { reason }));
  await notifyRequester(guild.client, request, lines);
  await sendLog(guild, {
    title: tr.server('logRejected', { name: request.name }),
    description: tr.server('logBody', { user: request.userId, staff: staffId }),
    color: settings.errorColor,
  });
  return null;
}

async function removePartner(guild, guildId) {
  const data = load();
  const partner = data.partners.find((item) => item.guildId === guildId);
  if (!partner) return null;
  if (partner.channelId && partner.messageId) {
    const channel = await guild.channels.fetch(partner.channelId).catch(() => null);
    await channel?.messages.delete(partner.messageId).catch(() => {});
  }
  if (partner.threadId) await guild.channels.delete(partner.threadId, 'Partner eltávolítva').catch(() => {});
  data.partners = data.partners.filter((item) => item !== partner);
  save(data);
  return partner;
}

// Az elbíráló kártya frissítése a kérelmek csatornájában (ha tudjuk, melyik üzenet).
async function markReview(guild, request, text, color) {
  if (!request.reviewChannelId) return;
  const channel = await guild.channels.fetch(request.reviewChannelId).catch(() => null);
  const message = channel ? await channel.messages.fetch(request.reviewMessageId).catch(() => null) : null;
  if (!message?.embeds[0]) return;
  await message.edit({ embeds: [EmbedBuilder.from(message.embeds[0]).setColor(color ?? settings.color).setFooter({ text })], components: [] }).catch(() => {});
}

async function accept(interaction, [id]) {
  const t = tr.user(interaction);
  if (!isStaff(interaction)) return void (await interaction.reply(ephemeral(t('staffOnly'))));
  if (!load().requests[id]) return void (await interaction.reply(ephemeral(t('gone'))));
  if (!partnerSettings.channelId && !partnerSettings.forumChannelId) return void (await interaction.reply(ephemeral(t('notSet'))));
  await interaction.deferUpdate();
  const error = await acceptRequest(interaction.guild, id, interaction.user.id, interaction.user.username);
  if (error) await interaction.followUp(ephemeral(t(error))).catch(() => {});
  await closeReview(interaction, tr.server('decidedAccepted', { user: interaction.user.id }).replace(/<@\d+>/, interaction.user.username));
}

async function showReject(interaction, [id]) {
  const t = tr.user(interaction);
  if (!isStaff(interaction)) return void (await interaction.reply(ephemeral(t('staffOnly'))));
  await interaction.showModal(new ModalBuilder().setCustomId(`partner:reject-modal:${id}`).setTitle(t('rejectTitle'))
    .addComponents(new ActionRowBuilder().addComponents(
      new TextInputBuilder().setCustomId('reason').setLabel(t('rejectReason')).setStyle(TextInputStyle.Paragraph)
        .setRequired(false).setMaxLength(500),
    )));
}

async function reject(interaction, [id]) {
  const t = tr.user(interaction);
  if (!isStaff(interaction)) return void (await interaction.reply(ephemeral(t('staffOnly'))));
  if (!load().requests[id]) return void (await interaction.reply(ephemeral(t('gone'))));
  await interaction.deferUpdate();
  const reason = readField(interaction, 'reason');
  await rejectRequest(interaction.guild, id, interaction.user.id, interaction.user.username, reason);
  await closeReview(interaction, tr.server('decidedRejected', { user: interaction.user.id }).replace(/<@\d+>/, interaction.user.username));
}

async function list(interaction) {
  const t = tr.user(interaction);
  const { partners } = load();
  const lines = partners.map((partner) => `🤝 **${partner.name}** • [${t('join')}](${partner.invite})`);
  const embed = new EmbedBuilder().setColor(settings.color)
    .setTitle(t('listTitle', { count: partners.length }))
    .setDescription(lines.join('\n').slice(0, 4096) || t('listEmpty'));
  await interaction.reply({ embeds: [embed], flags: MessageFlags.Ephemeral });
}

async function remove(interaction) {
  const t = tr.user(interaction);
  if (!isStaff(interaction)) return void (await interaction.reply(ephemeral(t('staffOnly'))));
  const name = interaction.options.getString('name', true).trim().toLowerCase();
  const found = load().partners.find((item) => item.name.toLowerCase() === name);
  if (!found) return void (await interaction.reply(ephemeral(t('notFound'))));
  const partner = await removePartner(interaction.guild, found.guildId);
  await interaction.reply(ephemeral(t('removed', { name: partner?.name ?? found.name })));
}

// A mi partner szövegünk: a vezérlőpulton átírt változat, vagy a partner-szoveg.md fájl.
function ourPartnerText() {
  const custom = String(partnerSettings.ourText ?? '').trim();
  if (custom) return custom.slice(0, 2000);
  try {
    return fs.readFileSync(path.join(__dirname, '..', '..', 'partner-szoveg.md'), 'utf8').trim().slice(0, 2000);
  } catch {
    return '';
  }
}

// A partner fórum: a beállított fórum csatorna, vagy ha a partner csatorna maga is fórum, az.
async function forumChannel(guild) {
  for (const id of [partnerSettings.forumChannelId, partnerSettings.channelId]) {
    if (!id) continue;
    const channel = await guild.channels.fetch(id).catch(() => null);
    if (channel?.type === ChannelType.GuildForum) return channel;
  }
  return null;
}

// A partner privátban elküldi a szövegét → a bot kirakja a fórumba, a szerver képével.
async function onDirectMessage(message) {
  if (message.author.bot || message.guild || message.channel.type !== ChannelType.DM) return;
  const data = load();
  const wait = data.awaiting?.[message.author.id];
  if (!wait) return;
  const both = (key, vars) => `🇭🇺 ${tr.as('hu')(key, vars)}\n🌐 ${tr.as('en')(key, vars)}`;
  if (wait.until < Date.now()) {
    delete data.awaiting[message.author.id];
    save(data);
    return void (await message.reply(both('textExpired')).catch(() => {}));
  }
  const text = message.content.trim();
  if (text.length < 10) return void (await message.reply(both('textTooShort')).catch(() => {}));

  const guild = message.client.guilds.cache.get(config.guildId);
  const partner = data.partners.find((item) => item.guildId === wait.guildId);
  const forum = guild ? await forumChannel(guild) : null;
  if (!guild || !partner || !forum) return void (await message.reply(both('textNoForum')).catch(() => {}));

  // Szöveg (ha nincs benne a meghívó, a végére tesszük), a szerver képe és a csatolt képek.
  let content = text.includes(partner.invite.replace('https://', '')) ? text : `${text}\n\n${partner.invite}`;
  const files = [];
  if (partner.icon) files.push(new AttachmentBuilder(partner.icon.replace(/size=\d+/, 'size=512'), { name: 'szerver.png' }));
  for (const attachment of [...message.attachments.values()].filter((a) => a.contentType?.startsWith('image/')).slice(0, 3)) {
    files.push(new AttachmentBuilder(attachment.url, { name: attachment.name }));
  }
  const embeds = [];
  if (content.length > 2000) {
    embeds.push(new EmbedBuilder().setColor(settings.color).setDescription(content.slice(0, 4096)));
    content = partner.invite;
  }
  const thread = await forum.threads.create({
    name: partner.name.slice(0, 100),
    message: { content, embeds, files, allowedMentions: { parse: [] } },
    reason: 'Partner szöveg',
  }).catch((error) => { console.error('Partner fórum hiba:', error.message); return null; });
  if (!thread) return void (await message.reply(both('textFailed')).catch(() => {}));

  partner.threadId = thread.id;
  partner.text = text.slice(0, 4000);
  delete data.awaiting[message.author.id];
  save(data);
  await message.reply(both('textPosted', { link: thread.url })).catch(() => {});
  // Viszonzásul a mi partner szövegünk, hogy ők is kirakják. Külön üzenetben, hogy egyben ki tudják másolni.
  const ours = ourPartnerText();
  if (ours) {
    await message.channel.send({
      content: both('ourTextIntro'),
      files: [new AttachmentBuilder(Buffer.from(ours, 'utf8'), { name: 'Penthouse_partner.txt' })],
    }).catch(() => {});
    await message.channel.send({ content: ours, allowedMentions: { parse: [] } }).catch(() => {});
  }
  await sendLog(guild, { title: tr.server('logPosted', { name: partner.name }), description: `<#${thread.id}>`, color: settings.successColor });
}

module.exports = {
  intents: () => [GatewayIntentBits.DirectMessages],
  events: { [Events.MessageCreate]: onDirectMessage },
  commands: [
    named(new SlashCommandBuilder(), ['partner-panel', 'Post the partnership request panel'],
      ['partner-panel', 'Kirakja a partnerkérelem panelt'])
      .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
    named(new SlashCommandBuilder(), ['partners', 'List of our partner servers'], ['partnerek', 'Partnerszervereink listája']),
    named(new SlashCommandBuilder(), ['partner-remove', 'Remove a partner'], ['partner-torles', 'Partner eltávolítása'])
      .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
      .addStringOption((option) => named(option, ['name', 'Name of the partner server'], ['nev', 'A partnerszerver neve'])
        .setRequired(true).setMaxLength(100)),
  ],
  handlers: {
    'partner-panel': postPanel,
    partners: list,
    'partner-remove': remove,
    'partner:request': showRequestModal,
    'partner:modal': submitRequest,
    'partner:accept': accept,
    'partner:reject': showReject,
    'partner:reject-modal': reject,
  },
  _internal: { inviteCode, load, acceptRequest, rejectRequest, removePartner, panelMessage, onDirectMessage, forumChannel },
};
