// Admin / moderátor jelentkezés.
// A tagok a panel gombjával jelentkeznek, a lapok a beállított (zárt) csatornába mennek.
// A lapokat csak a tulajok és az általuk megadott rangok láthatják és bírálhatják el.
const {
  ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelType, EmbedBuilder, Events, MessageFlags, ModalBuilder,
  PermissionFlagsBits, SlashCommandBuilder, TextInputBuilder, TextInputStyle,
} = require('discord.js');
const settings = require('../../settings');
const { notify } = require('../notify');
const config = require('../config');
const overrides = require('../overrides');
const { ephemeral, sendLog } = require('../utils');
const { readJson, writeJson } = require('../store');
const { langOf, named, translator } = require('../i18n');

const ACCESS = [
  PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory,
  PermissionFlagsBits.AttachFiles, PermissionFlagsBits.EmbedLinks,
];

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
    winOpen: '🟢 Nyitva', winOpenUntil: '🟢 Nyitva · lezárul {rel} ({abs})', winNotYet: '⏳ Nyílik {rel} ({abs})', winEnded: '🔴 Lezárva', winOff: '🔴 Most zárva',
    closedNotYet: '⏳ A(z) {position} jelentkezés még nem nyílt meg. Nyílik: {abs} ({rel}).',
    closedEnded: '🔴 A(z) {position} jelentkezés lezárult. Figyeld a bejelentéseket, mikor nyílik újra!',
    closedOff: '🔴 A(z) {position} jelentkezés most zárva van. Figyeld a bejelentéseket!',
    winSet: '✅ {position} jelentkezés: {state}',
    ownerOnly: 'Ezt csak a tulajok állíthatják.',
    badDate: 'Nem értem a dátumot. Így írd: 2026-12-31 20:00',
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
    dmAccepted: '🎉 A(z) **{guild}** szerveren elfogadták a **{position}** lapodat! Következik a TGF ebben a csatornában: <#{channel}>',
    dmPassed: '🎉 Gratulálunk! Sikeres volt a TGF, mostantól **{position}** vagy a(z) **{guild}** szerveren!',
    dmFailed: 'Sajnos nem sikerült a TGF a(z) **{guild}** szerveren (**{position}**).',
    tgfTitle: '🎤 TGF: {position}',
    tgfBody: '🇭🇺 Gratulálunk <@{user}>, elfogadták a lapodat! 🎉\nItt fog veled beszélni a csapat (TGF). Légy türelmes, hamarosan jelentkeznek.\n\n🌐 Congrats <@{user}>, your application was accepted! 🎉\nThe team will talk to you here (TGF). Please be patient, they will be with you soon.',
    tgfStaffHint: 'A TGF után a csapat a lenti gombokkal zárja le. / After the TGF, the team closes it with the buttons below.',
    tgfPass: 'Sikeres TGF – rang megadása',
    tgfFail: 'Sikertelen TGF',
    tgfFailTitle: 'Sikertelen TGF',
    tgfDone: '{result} Ez a csatorna 10 másodperc múlva törlődik. / This channel will be deleted in 10 seconds.',
    tgfPassed: '✅ Sikeres TGF! <@{user}> megkapta a rangot. / Passed! <@{user}> got the role.',
    tgfFailedMsg: '❌ Sikertelen TGF. / The TGF was not passed.',
    tgfOpened: '🎤 TGF csatorna: <#{channel}>',
    tgfDeleteFailed: '⚠️ Nem tudtam törölni ezt a csatornát: {reason}\nAdj jogot a botnak, és nyomd meg a gombot, vagy töröld kézzel.',
    tgfDeleteRetry: 'Törlés újra',
    tgfDeleteNoPerm: 'a botnak nincs **Csatornák kezelése** joga ebben a kategóriában',
    tgfNoChannel: '⚠️ Nem tudtam létrehozni a TGF csatornát. Kell a botnak a **Csatornák kezelése** jog.',
    statusTgf: '🎤 TGF folyamatban: <#{channel}>',
    statusPassed: '🎉 Sikeres TGF ({user})',
    statusFailed: '❌ Sikertelen TGF ({user})',
    logTgfPassed: '📋 Sikeres TGF: {position}',
    logTgfFailed: '📋 Sikertelen TGF: {position}',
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
    winOpen: '🟢 Open', winOpenUntil: '🟢 Open · closes {rel} ({abs})', winNotYet: '⏳ Opens {rel} ({abs})', winEnded: '🔴 Closed', winOff: '🔴 Closed for now',
    closedNotYet: '⏳ {position} applications are not open yet. Opens: {abs} ({rel}).',
    closedEnded: '🔴 {position} applications have closed. Watch the announcements for the next round!',
    closedOff: '🔴 {position} applications are closed right now. Watch the announcements!',
    winSet: '✅ {position} applications: {state}',
    ownerOnly: 'Only the owners can change this.',
    badDate: 'I do not understand the date. Write it like: 2026-12-31 20:00',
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
    dmAccepted: '🎉 Your **{position}** application on **{guild}** was accepted! Next is the TGF in this channel: <#{channel}>',
    dmPassed: '🎉 Congratulations! You passed the TGF, you are now a **{position}** on **{guild}**!',
    dmFailed: 'Unfortunately you did not pass the TGF on **{guild}** (**{position}**).',
    tgfTitle: '🎤 TGF: {position}',
    tgfBody: '🇭🇺 Gratulálunk <@{user}>, elfogadták a lapodat! 🎉\nItt fog veled beszélni a csapat (TGF). Légy türelmes, hamarosan jelentkeznek.\n\n🌐 Congrats <@{user}>, your application was accepted! 🎉\nThe team will talk to you here (TGF). Please be patient, they will be with you soon.',
    tgfStaffHint: 'A TGF után a csapat a lenti gombokkal zárja le. / After the TGF, the team closes it with the buttons below.',
    tgfPass: 'TGF passed – give role',
    tgfFail: 'TGF failed',
    tgfFailTitle: 'TGF failed',
    tgfDone: '{result} Ez a csatorna 10 másodperc múlva törlődik. / This channel will be deleted in 10 seconds.',
    tgfPassed: '✅ Sikeres TGF! <@{user}> megkapta a rangot. / Passed! <@{user}> got the role.',
    tgfFailedMsg: '❌ Sikertelen TGF. / The TGF was not passed.',
    tgfOpened: '🎤 TGF channel: <#{channel}>',
    tgfDeleteFailed: '⚠️ I could not delete this channel: {reason}\nGive the bot the permission and press the button, or delete it by hand.',
    tgfDeleteRetry: 'Delete again',
    tgfDeleteNoPerm: 'the bot has no **Manage Channels** permission in this category',
    tgfNoChannel: '⚠️ I could not create the TGF channel. The bot needs the **Manage Channels** permission.',
    statusTgf: '🎤 TGF in progress: <#{channel}>',
    statusPassed: '🎉 TGF passed ({user})',
    statusFailed: '❌ TGF failed ({user})',
    logTgfPassed: '📋 TGF passed: {position}',
    logTgfFailed: '📋 TGF failed: {position}',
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
const load = () => ({ tgf: {}, ...readJson(FILE, { pending: {}, lastRejected: {}, managedRoles: [] }) });
const save = (data) => writeJson(FILE, data);
const viewerRoles = () => (Array.isArray(cfg().viewerRoleIds) ? cfg().viewerRoleIds : []);

const isOwner = (member) => member.guild.ownerId === member.id
  || (settings.ownerRoleIds ?? []).some((id) => member.roles.cache.has(id));
const canReview = (member) => isOwner(member) || viewerRoles().some((id) => member.roles.cache.has(id));

// ===== Időre szóló jelentkezés =====
// applications.windows.<pozíció> = { open: igen/nem, from: '2026-12-20T18:00', until: '2026-12-31T20:00' } (magyar idő szerint)
const TIME_ZONE = 'Europe/Budapest';
function zoneOffset(ms) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: TIME_ZONE, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' })
    .formatToParts(ms).map((part) => [part.type, part.value]));
  return Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second) - Math.floor(ms / 1000) * 1000;
}
function localToMs(text) {
  const m = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})$/.exec(String(text ?? '').trim());
  if (!m) return null;
  const guess = Date.UTC(m[1], m[2] - 1, m[3], m[4], m[5]);
  const first = guess - zoneOffset(guess);
  return guess - zoneOffset(first);
}
function windowOf(position, now = Date.now()) {
  const w = cfg().windows?.[position] ?? {};
  const from = localToMs(w.from);
  const until = localToMs(w.until);
  if (w.open === false) return { state: 'off', from, until };
  if (from && now < from) return { state: 'notYet', from, until };
  if (until && now >= until) return { state: 'ended', from, until };
  return { state: 'open', from, until };
}
const stamp = (ms, style) => `<t:${Math.floor(ms / 1000)}:${style}>`;
function windowLine(T, position) {
  const w = windowOf(position);
  if (w.state === 'open') return w.until ? T('winOpenUntil', { rel: stamp(w.until, 'R'), abs: stamp(w.until, 'f') }) : T('winOpen');
  if (w.state === 'notYet') return T('winNotYet', { rel: stamp(w.from, 'R'), abs: stamp(w.from, 'f') });
  return T(w.state === 'ended' ? 'winEnded' : 'winOff');
}
const windowSignature = () => Object.keys(POSITIONS).map((p) => windowOf(p).state + (cfg().windows?.[p]?.from ?? '') + (cfg().windows?.[p]?.until ?? '')).join('|') + enabled();

function panelPayload() {
  const hu = tr.as('hu');
  const en = tr.as('en');
  const status = Object.entries(POSITIONS).map(([id, position]) => `${position.emoji} **${hu(id)}** — ${windowLine(hu, id)}`).join('\n');
  const statusEn = Object.entries(POSITIONS).map(([id, position]) => `${position.emoji} **${en(id)}** — ${windowLine(en, id)}`).join('\n');
  const embed = new EmbedBuilder().setColor(0xa855f7)
    .setTitle(`${hu('panelTitle')} / ${en('panelTitle').replace('📋 ', '')}`)
    .setDescription(`🇭🇺 ${hu('panelBody')}\n${status}\n\n🌐 ${en('panelBody')}\n${statusEn}`);
  const row = new ActionRowBuilder().addComponents(
    ...Object.entries(POSITIONS).map(([id, position]) => {
      const open = enabled() && windowOf(id).state === 'open';
      return new ButtonBuilder().setCustomId(`app:apply:${id}`)
        .setLabel(`${hu(id) === en(id) ? hu(id) : `${hu(id)} / ${en(id)}`}${open ? '' : ' 🔒'}`).setEmoji({ name: position.emoji })
        .setStyle(id === 'admin' ? ButtonStyle.Danger : ButtonStyle.Primary).setDisabled(!open);
    }),
  );
  return { embeds: [embed], components: [row] };
}

// A kint lévő panelek (a régit is megjegyzi, amikor valaki rányom) frissülnek, ha egy jelentkezés nyílik vagy zárul.
function rememberPanel(message) {
  if (!message?.id || !message.channelId) return;
  const data = load();
  data.panels = (data.panels ?? []).filter((p) => p.messageId !== message.id);
  data.panels.push({ channelId: message.channelId, messageId: message.id });
  data.panels = data.panels.slice(-5);
  save(data);
}
let lastSignature = null;
async function refreshPanels(client, force = false) {
  const signature = windowSignature();
  if (!force && signature === lastSignature) return;
  lastSignature = signature;
  const data = load();
  const keep = [];
  for (const panel of data.panels ?? []) {
    const channel = await client.channels.fetch(panel.channelId).catch(() => null);
    const message = await channel?.messages?.fetch(panel.messageId).catch(() => null);
    if (!message) continue;
    await message.edit(panelPayload()).catch((error) => console.error('Jelentkezés panel frissítés:', error.message));
    keep.push(panel);
  }
  if (keep.length !== (data.panels ?? []).length) {
    const fresh = load();
    fresh.panels = keep;
    save(fresh);
  }
}

// /jelentkezes-ido: nyitás, zárás, kezdet és határidő Discordból.
function parseDate(text) {
  if (!text) return '';
  const m = /^(\d{4})[.\-/ ]\s*(\d{1,2})[.\-/ ]\s*(\d{1,2})\.?(?:[ T]+(\d{1,2})[:.](\d{2}))?$/.exec(String(text).trim());
  if (!m || Number(m[2]) > 12 || Number(m[3]) > 31 || Number(m[4] ?? 0) > 23) return null;
  return `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}T${(m[4] ?? '23').padStart(2, '0')}:${m[5] ?? '59'}`;
}

async function setWindow(interaction) {
  const t = tr.user(interaction);
  if (!isOwner(interaction.member)) return void (await interaction.reply(ephemeral(t('ownerOnly'))));
  const position = interaction.options.getString('position', true);
  const mode = interaction.options.getString('state', true);
  const from = parseDate(interaction.options.getString('from'));
  const until = parseDate(interaction.options.getString('until'));
  if (from === null || until === null) return void (await interaction.reply(ephemeral(t('badDate'))));
  // Nyitva: határidő nélkül. Időre: a megadott kezdet (üres = most) és határidő. Zárva: le van zárva.
  const next = mode === 'timed' ? { open: true, from, until } : { open: mode === 'open', from: '', until: '' };
  settings.applications.windows = { ...(cfg().windows ?? {}), [position]: next };
  overrides.setValues({ [`applications.windows.${position}.open`]: next.open, [`applications.windows.${position}.from`]: next.from, [`applications.windows.${position}.until`]: next.until });
  await refreshPanels(interaction.client, true);
  await interaction.reply(ephemeral(t('winSet', { position: `${POSITIONS[position].emoji} ${t(position)}`, state: windowLine(t, position) })));
}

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
  const message = await interaction.channel.send(panelPayload());
  rememberPanel(message);
  await interaction.reply(ephemeral(t('panelPosted')));
}

// A vezérlőpultról: panel kirakása egy csatornába.
async function postPanelTo(client, channelId) {
  const channel = await client.channels.fetch(channelId).catch(() => null);
  if (!channel?.isTextBased?.() || channel.guildId !== config.guildId) throw new Error('channel');
  const message = await channel.send(panelPayload());
  rememberPanel(message);
  return message;
}

async function showForm(interaction, [position]) {
  const t = tr.user(interaction);
  if (!enabled()) return void (await interaction.reply(ephemeral(t('disabled'))));
  if (!POSITIONS[position]) return;
  if (interaction.message) rememberPanel(interaction.message);
  const w = windowOf(position);
  if (w.state !== 'open') {
    if (interaction.message) await refreshPanels(interaction.client, true).catch(() => {});
    const name = `${POSITIONS[position].emoji} ${t(position)}`;
    const key = { notYet: 'closedNotYet', ended: 'closedEnded', off: 'closedOff' }[w.state];
    return void (await interaction.reply(ephemeral(t(key, { position: name, rel: w.from ? stamp(w.from, 'R') : '', abs: w.from ? stamp(w.from, 'f') : '' }))));
  }
  const data = load();
  if ([...Object.values(data.pending), ...Object.values(data.tgf)].some((app) => app.userId === interaction.user.id)) {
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
  // Ha közben lejárt a határidő, 2 perc türelmi idő jár (aki még az űrlapot töltötte).
  const w = windowOf(position, Date.now() - 120000);
  if (POSITIONS[position] && w.state !== 'open' && windowOf(position).state !== 'open') {
    return void (await interaction.editReply(t(w.state === 'notYet' ? 'closedOff' : w.state === 'ended' ? 'closedEnded' : 'closedOff', { position: `${POSITIONS[position].emoji} ${t(position)}` })));
  }
  const data = load();
  if ([...Object.values(data.pending), ...Object.values(data.tgf)].some((app) => app.userId === interaction.user.id)) {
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
  const review = await channel.send({ embeds: [embed], components: [reviewButtons(id)], allowedMentions: { parse: [] } });

  data.pending[id] = {
    userId: interaction.user.id, position, lang: langOf(interaction.locale), at: Date.now(),
    reviewChannelId: channel.id, reviewMessageId: review.id, answers,
  };
  save(data);
  await interaction.editReply(t('sent'));
  notify('applications', '📋 Új jelentkezés', `${interaction.user.username} • ${T(position)}`, { tags: ['clipboard'], priority: 4 });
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

// Lap elfogadása: még nincs rang, hanem nyílik egy TGF csatorna (mint egy ticket).
async function accept(interaction, [id]) {
  const t = tr.user(interaction);
  if (!canReview(interaction.member)) return void (await interaction.reply(ephemeral(t('viewersOnly'))));
  const data = load();
  const app = data.pending[id];
  if (!app) return void (await interaction.reply(ephemeral(t('gone'))));
  await interaction.deferReply({ flags: MessageFlags.Ephemeral });

  const T = tr.server;
  const { guild } = interaction;
  const member = await guild.members.fetch(app.userId).catch(() => null);
  const staffRoles = [...new Set([...(settings.ownerRoleIds ?? []), ...viewerRoles()])].filter((roleId) => guild.roles.cache.has(roleId));
  const reviewChannel = await guild.channels.fetch(app.reviewChannelId ?? cfg().channelId).catch(() => null);
  const parent = cfg().tgfCategoryId || reviewChannel?.parentId || config.ticketCategoryId || null;
  const slug = (member?.user.username ?? 'tag').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 20) || 'tag';
  const room = await guild.channels.create({
    name: `🎤•tgf-${slug}`,
    type: ChannelType.GuildText,
    parent,
    topic: `TGF • ${T(app.position)} • <@${app.userId}>`,
    permissionOverwrites: [
      { id: guild.roles.everyone.id, deny: [PermissionFlagsBits.ViewChannel] },
      ...(member ? [{ id: app.userId, allow: ACCESS }] : []),
      ...staffRoles.map((roleId) => ({ id: roleId, allow: ACCESS })),
      { id: interaction.user.id, allow: ACCESS },
      { id: interaction.client.user.id, allow: [...ACCESS, PermissionFlagsBits.ManageChannels] },
    ],
  }).catch((error) => {
    console.error('Jelentkezések: nem sikerült a TGF csatorna:', error.message);
    return null;
  });
  if (!room) return void (await interaction.editReply(t('tgfNoChannel')));

  const pos = `${POSITIONS[app.position].emoji} ${tr.as('hu')(app.position)} / ${tr.as('en')(app.position)}`;
  const embed = new EmbedBuilder().setColor(0xa855f7)
    .setTitle(T('tgfTitle', { position: pos }))
    .setDescription(T('tgfBody', { user: app.userId }))
    .setThumbnail(member?.user.displayAvatarURL() ?? null)
    .addFields(...['age', 'active', 'experience', 'why', 'situation']
      .filter((key) => app.answers?.[key])
      .map((key) => ({ name: `╰ ${T(key)}`, value: app.answers[key].slice(0, 1024) })))
    .setFooter({ text: T('tgfStaffHint') });
  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId(`app:tgf-pass:${id}`).setLabel(T('tgfPass')).setEmoji({ name: '✅' }).setStyle(ButtonStyle.Success),
    new ButtonBuilder().setCustomId(`app:tgf-fail:${id}`).setLabel(T('tgfFail')).setEmoji({ name: '❌' }).setStyle(ButtonStyle.Danger),
  );
  await room.send({
    content: [`<@${app.userId}>`, ...staffRoles.map((roleId) => `<@&${roleId}>`)].join(' '),
    embeds: [embed], components: [row],
    allowedMentions: { users: [app.userId], roles: staffRoles },
  });

  delete data.pending[id];
  data.tgf[id] = { ...app, tgfChannelId: room.id, acceptedBy: interaction.user.id };
  save(data);

  await closeReview(interaction, T('decidedAccepted', { user: interaction.user.username }).concat(' • ', T('statusTgf', { channel: room.id }).replace(/<#\d+>/, `#${room.name}`)), 0x22d3ee);
  const U = tr.as(app.lang);
  await interaction.client.users.send(app.userId, U('dmAccepted', { guild: guild.name, position: U(app.position), channel: room.id })).catch(() => {});
  await interaction.editReply(t('tgfOpened', { channel: room.id }));
  await sendLog(guild, {
    title: T('logAccepted', { position: T(app.position) }),
    description: `${T('logBody', { user: app.userId, staff: interaction.user.id })}\n${T('statusTgf', { channel: room.id })}`,
    color: 0x22d3ee,
  });
}

// A lap kártyájának frissítése a tgf-lapok csatornában (honnan tudja a csapat, mi lett a vége).
async function markReview(guild, app, text, color) {
  const channel = app.reviewChannelId ? await guild.channels.fetch(app.reviewChannelId).catch(() => null) : null;
  const message = channel ? await channel.messages.fetch(app.reviewMessageId).catch(() => null) : null;
  if (!message?.embeds[0]) return;
  const embed = EmbedBuilder.from(message.embeds[0]).setColor(color).setFooter({ text });
  await message.edit({ embeds: [embed], components: [] }).catch(() => {});
}

async function endTgf(interaction, text) {
  await interaction.message.edit({ components: [] }).catch(() => {});
  await interaction.channel?.send({ content: tr.server('tgfDone', { result: text }), allowedMentions: { parse: [] } }).catch(() => {});
  // A törlést elmenti, így akkor is megtörténik, ha közben a bot újraindul (pl. a telefon elaltatja).
  const data = load();
  data.pendingDeletes = [...(data.pendingDeletes ?? []).filter((item) => item.channelId !== interaction.channelId),
    { channelId: interaction.channelId, at: Date.now() + 10000, tries: 0 }];
  save(data);
  setTimeout(() => runPendingDeletes(interaction.client).catch((error) => console.error('TGF törlés hiba:', error)), 10500);
}

let deleting = false;
async function runPendingDeletes(client) {
  if (deleting) return;
  deleting = true;
  try {
    const guild = client.guilds.cache.get(config.guildId);
    const data = load();
    const due = (data.pendingDeletes ?? []).filter((item) => item.at <= Date.now());
    if (!guild || !due.length) return;
    for (const item of due) {
      const done = await deleteTgfChannel(guild, item.channelId, item.tries >= 2);
      const fresh = load();
      fresh.pendingDeletes = (fresh.pendingDeletes ?? []).filter((entry) => entry.channelId !== item.channelId);
      if (!done && item.tries < 2) fresh.pendingDeletes.push({ ...item, at: Date.now() + 5000, tries: item.tries + 1 });
      save(fresh);
    }
  } finally {
    deleting = false;
  }
}

// A TGF csatorna törlése. Ha az utolsó próba is elbukik, kiírja a csatornába és a naplóba, mi a baj.
async function deleteTgfChannel(guild, channelId, lastTry) {
  try {
    await guild.channels.delete(channelId, 'TGF vége');
    return true;
  } catch (error) {
    if (error?.code === 10003) return true; // már nincs meg (pl. valaki kézzel törölte)
    console.error('TGF csatorna törlése nem sikerült:', error?.message ?? error);
    if (!lastTry) return false;
    const reason = error?.code === 50013 ? tr.server('tgfDeleteNoPerm') : (error?.message ?? '?');
    const channel = await guild.channels.fetch(channelId).catch(() => null);
    await channel?.send({
      content: tr.server('tgfDeleteFailed', { reason }),
      components: [new ActionRowBuilder().addComponents(new ButtonBuilder().setCustomId('app:tgf-delete').setLabel(tr.server('tgfDeleteRetry')).setEmoji({ name: '🗑️' }).setStyle(ButtonStyle.Danger))],
    }).catch(() => {});
    await sendLog(guild, { title: '⚠️ TGF csatorna törlése nem sikerült', description: `<#${channelId}>\n${reason}`, color: 0xef4444 });
    return true;
  }
}

async function retryDelete(interaction) {
  const t = tr.user(interaction);
  if (!canReview(interaction.member)) return void (await interaction.reply(ephemeral(t('viewersOnly'))));
  await interaction.deferUpdate();
  await deleteTgfChannel(interaction.guild, interaction.channelId, true);
}

async function tgfPass(interaction, [id]) {
  const t = tr.user(interaction);
  if (!canReview(interaction.member)) return void (await interaction.reply(ephemeral(t('viewersOnly'))));
  const data = load();
  const app = data.tgf[id];
  if (!app) return void (await interaction.reply(ephemeral(t('gone'))));
  await interaction.deferUpdate();
  delete data.tgf[id];
  delete data.lastRejected[app.userId];
  save(data);

  const T = tr.server;
  const { guild } = interaction;
  const roleId = cfg()[POSITIONS[app.position].roleKey];
  const member = await guild.members.fetch(app.userId).catch(() => null);
  if (roleId && member) await member.roles.add(roleId, `${T(app.position)}: sikeres TGF`).catch((error) => console.error('Jelentkezések: rang hiba:', error.message));

  await markReview(guild, app, T('statusPassed', { user: interaction.user.username }), settings.successColor ?? 0x22c55e);
  const U = tr.as(app.lang);
  await interaction.client.users.send(app.userId, U('dmPassed', { guild: guild.name, position: U(app.position) })).catch(() => {});
  if (cfg().resultsChannelId) {
    const results = await guild.channels.fetch(cfg().resultsChannelId).catch(() => null);
    await results?.send({
      embeds: [new EmbedBuilder().setColor(0xa855f7).setTitle(T('resultTitle'))
        .setDescription(T('resultBody', { user: `<@${app.userId}>`, position: tr.as('hu')(app.position), positionEn: tr.as('en')(app.position) }))
        .setThumbnail(member?.user.displayAvatarURL() ?? null)],
      allowedMentions: { users: [app.userId] },
    }).catch(() => {});
  }
  await sendLog(guild, {
    title: T('logTgfPassed', { position: T(app.position) }),
    description: T('logBody', { user: app.userId, staff: interaction.user.id }),
    color: settings.successColor,
  });
  await endTgf(interaction, T('tgfPassed', { user: app.userId }));
}

async function showTgfFail(interaction, [id]) {
  const t = tr.user(interaction);
  if (!canReview(interaction.member)) return void (await interaction.reply(ephemeral(t('viewersOnly'))));
  await interaction.showModal(new ModalBuilder().setCustomId(`app:tgf-fail-modal:${id}`).setTitle(t('tgfFailTitle'))
    .addComponents(new ActionRowBuilder().addComponents(
      new TextInputBuilder().setCustomId('reason').setLabel(t('rejectReason')).setStyle(TextInputStyle.Paragraph)
        .setRequired(false).setMaxLength(500),
    )));
}

async function tgfFail(interaction, [id]) {
  const t = tr.user(interaction);
  if (!canReview(interaction.member)) return void (await interaction.reply(ephemeral(t('viewersOnly'))));
  const data = load();
  const app = data.tgf[id];
  if (!app) return void (await interaction.reply(ephemeral(t('gone'))));
  await interaction.deferUpdate();
  const reason = readField(interaction, 'reason');
  delete data.tgf[id];
  data.lastRejected[app.userId] = Date.now();
  save(data);

  const T = tr.server;
  await markReview(interaction.guild, app, T('statusFailed', { user: interaction.user.username }) + (reason ? ` • ${reason}` : ''), settings.errorColor ?? 0xef4444);
  const U = tr.as(app.lang);
  const lines = [U('dmFailed', { guild: interaction.guild.name, position: U(app.position) })];
  if (reason) lines.push(U('dmReason', { reason }));
  await interaction.client.users.send(app.userId, lines.join('\n')).catch(() => {});
  await sendLog(interaction.guild, {
    title: T('logTgfFailed', { position: T(app.position) }),
    description: T('logBody', { user: app.userId, staff: interaction.user.id }) + (reason ? `\n${reason}` : ''),
    color: settings.errorColor,
  });
  await endTgf(interaction, T('tgfFailedMsg'));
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
  windowOf,
  postPanelTo,
  refreshPanels,
  commands: [
    named(new SlashCommandBuilder(), ['application-panel', 'Post the admin / moderator application panel'],
      ['jelentkezes-panel', 'Kirakja az admin / moderátor jelentkezés panelt'])
      .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
    named(new SlashCommandBuilder(), ['application-time', 'Owners: open, close or time-limit applications'],
      ['jelentkezes-ido', 'Tulajok: jelentkezés nyitása, zárása vagy határideje'])
      .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
      .addStringOption((o) => named(o, ['position', 'Which one'], ['pozicio', 'Melyik']).setRequired(true)
        .addChoices({ name: 'Moderator', value: 'moderator', name_localizations: { hu: 'Moderátor' } }, { name: 'Admin', value: 'admin' }))
      .addStringOption((o) => named(o, ['state', 'Open, closed or timed'], ['allapot', 'Nyitva, zárva vagy időre']).setRequired(true)
        .addChoices(
          { name: 'Open (no deadline)', value: 'open', name_localizations: { hu: 'Nyitva (határidő nélkül)' } },
          { name: 'Timed (start / deadline)', value: 'timed', name_localizations: { hu: 'Időre (kezdet / határidő)' } },
          { name: 'Closed', value: 'closed', name_localizations: { hu: 'Zárva' } },
        ))
      .addStringOption((o) => named(o, ['until', 'Deadline, e.g. 2026-12-31 20:00'], ['vege', 'Határidő, pl. 2026-12-31 20:00']).setMaxLength(20))
      .addStringOption((o) => named(o, ['from', 'Opens at, e.g. 2026-12-20 18:00 (optional)'], ['kezdete', 'Mikor nyíljon, pl. 2026-12-20 18:00 (nem kötelező)']).setMaxLength(20)),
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
    'application-time': setWindow,
    'applications-viewer-add': (interaction) => changeViewers(interaction, true),
    'applications-viewer-remove': (interaction) => changeViewers(interaction, false),
    'app:apply': showForm,
    'app:form': submitForm,
    'app:accept': accept,
    'app:reject': showReject,
    'app:reject-modal': reject,
    'app:tgf-pass': tgfPass,
    'app:tgf-fail': showTgfFail,
    'app:tgf-fail-modal': tgfFail,
    'app:tgf-delete': retryDelete,
  },
  events: {
    [Events.ClientReady]: async (client) => {
      const guild = client.guilds.cache.get(require('../config').guildId);
      if (guild && enabled()) await syncChannel(guild);
      // Újraindulás után befejezi a félbemaradt TGF csatorna-törléseket, és fél percenként ellenőriz.
      await runPendingDeletes(client).catch(console.error);
      setInterval(() => runPendingDeletes(client).catch(console.error), 30000).unref?.();
      // Percenként ellenőrzi, nyílt-e vagy zárult-e egy jelentkezés, és frissíti a panelt.
      await refreshPanels(client, true).catch(console.error);
      setInterval(() => refreshPanels(client).catch(console.error), 60000).unref?.();
    },
  },
  _internal: { syncChannel, canReview, isOwner, runPendingDeletes, localToMs, parseDate, panelPayload },
};
