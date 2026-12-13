const {
  ActionRowBuilder, AttachmentBuilder, ButtonBuilder, ButtonStyle, ChannelType, EmbedBuilder,
  PermissionFlagsBits, UserSelectMenuBuilder,
} = require('discord.js');
const settings = require('../settings');
const { findChannel, userError } = require('./channels');
const { translator } = require('./i18n');
const { roomBanner, canDraw } = require('./welcomeImage');

const tr = translator({
  hu: {
    notSet: 'Az ideiglenes hangszobák nincsenek beállítva. Szólj egy adminnak!',
    panelTitle: '✧ ˚ Szoba kezelése ˚ ✧',
    panelBody: 'Ez a te saját szobád! Az alábbi gombokkal állíthatod be.\nHa a tulajdonos kilép, bárki átveheti a szobát.',
    rename: 'Átnevezés',
    limit: 'Létszám',
    unlock: 'Nyitás',
    lock: 'Zárás',
    claim: 'Átvétel',
    kick: '🚫 Tag kirúgása a szobából',
    allow: '✅ Tag beengedése a szobába',
    transfer: '👑 Tulajdonjog átadása',
    hide: 'Elrejtés',
    show: 'Megjelenítés',
    owner: '👑 Tulajdonos',
    access: '🔐 Belépés',
    visibility: '👁️ Láthatóság',
    size: '👥 Létszám',
    open: 'Bárki beléphet',
    closed: 'Zárva',
    visible: 'Látható',
    hidden: 'Rejtett',
    noLimit: 'Nincs korlát',
    people: '{n} fő',
  },
  en: {
    notSet: 'Temporary voice rooms are not set up. Ask an admin!',
    panelTitle: '✧ ˚ Room controls ˚ ✧',
    panelBody: 'This is your own room! Set it up with the buttons below.\nIf the owner leaves, anyone can claim the room.',
    rename: 'Rename',
    limit: 'Limit',
    unlock: 'Unlock',
    lock: 'Lock',
    claim: 'Claim',
    kick: '🚫 Kick a member from the room',
    allow: '✅ Let a member into the room',
    transfer: '👑 Transfer ownership',
    hide: 'Hide',
    show: 'Show',
    owner: '👑 Owner',
    access: '🔐 Access',
    visibility: '👁️ Visibility',
    size: '👥 Limit',
    open: 'Anyone can join',
    closed: 'Locked',
    visible: 'Visible',
    hidden: 'Hidden',
    noLimit: 'No limit',
    people: '{n} people',
  },
});


const {
  categoryId, hubId, categoryName, categoryOldNames, hubName, emptyTimeoutMinutes,
} = settings.tempVoice;
const MEMBER_ACCESS = [
  PermissionFlagsBits.ViewChannel, PermissionFlagsBits.Connect,
  PermissionFlagsBits.Speak, PermissionFlagsBits.SendMessages,
];
const BOT_ACCESS = [
  ...MEMBER_ACCESS, PermissionFlagsBits.ManageChannels, PermissionFlagsBits.MoveMembers,
  PermissionFlagsBits.EmbedLinks, PermissionFlagsBits.ReadMessageHistory,
];

const RETRY_MS = 60000;
let setupPromise = null;
let setupCheckedAt = 0;
let warned = false;

// A bot nem hoz létre semmit: a kategóriát és a létrehozó csatornát te készíted el.
async function findSetup(guild) {
  const hub = await findChannel(guild, 'tempVoiceHub', {
    id: hubId, name: hubName, oldNames: ['Szoba létrehozása', 'Create a room'], type: ChannelType.GuildVoice,
  });
  // A kategória az, amelyikben a létrehozó csatorna van – így átnevezés után is megtalálja.
  const category = (hub?.parent?.type === ChannelType.GuildCategory ? hub.parent : null)
    ?? await findChannel(guild, 'tempVoiceCategory', {
      id: categoryId, name: categoryName, oldNames: [...(categoryOldNames ?? []), 'Ideiglenes VC'], type: ChannelType.GuildCategory,
    });
  if (category && hub) {
    warned = false;
    return { categoryId: category.id, hubId: hub.id };
  }
  if (!warned) {
    warned = true;
    require('./utils').sendLog(guild, {
      title: '⚠️ Az ideiglenes szobák nem működnek',
      description: `Nem találom ${category ? '' : 'az ideiglenes szobák kategóriáját'}${!category && !hub ? ' és ' : ''}${hub ? '' : 'a „Szoba létrehozása” hangcsatornát'}.\n`
        + 'Állítsd be a vezérlőpulton: **Csatornák és rangok → Szoba létrehozása hangcsatorna**.',
      color: 0xef4444,
    }).catch(() => {});
    console.warn(`Hangszobák kikapcsolva: nem találom ${category ? '' : `a(z) "${categoryName}" kategóriát`}`
      + `${!category && !hub ? ' és ' : ''}${hub ? '' : `a(z) "${hubName}" hangcsatornát`}. `
      + 'Hozd létre, vagy add meg az azonosítóját a settings.js fájlban.');
  }
  return null;
}

// Ha nincs meg, percenként újra megnézi, így a létrehozás után újraindítás nélkül is működik.
function ensureSetup(guild) {
  if (!setupPromise || Date.now() - setupCheckedAt > RETRY_MS) {
    setupCheckedAt = Date.now();
    setupPromise = findSetup(guild).then((setup) => {
      if (!setup) return null;
      setupCheckedAt = Infinity; // ha megvan, nem kell újra keresni
      return setup;
    }).catch((error) => {
      setupPromise = null;
      throw error;
    });
  }
  return setupPromise;
}

async function isTempRoom(channel) {
  if (channel?.type !== ChannelType.GuildVoice) return false;
  const setup = await ensureSetup(channel.guild);
  return Boolean(setup) && channel.parentId === setup.categoryId && channel.id !== setup.hubId;
}

async function deleteIfEmpty(channel) {
  if (!(await isTempRoom(channel)) || channel.members.size > 0) return;
  await channel.delete().catch((error) => {
    if (error.code !== 10003) console.error('Nem sikerült törölni a szobát:', error.message); // 10003: már törölve
  });
}

// A szoba mostani állapota a jogosultságokból olvasható ki.
function roomState(channel) {
  const everyone = channel.guild.roles.everyone;
  const perms = channel.permissionsFor(everyone);
  return {
    locked: !perms.has(PermissionFlagsBits.Connect),
    hidden: !perms.has(PermissionFlagsBits.ViewChannel),
    limit: channel.userLimit ?? 0,
  };
}

function roomPanel(ownerId, { locked = false, hidden = false, limit = 0 } = {}) {
  const T = tr.server;
  // Ugyanaz a fa-stílus, mint a csatornaneveknél (╭ ┊ ╰).
  const embed = new EmbedBuilder().setColor(locked ? 0xdb2777 : 0xa855f7).setTitle(T('panelTitle'))
    .setDescription([
      T('panelBody', { owner: ownerId }),
      '',
      `╭${T('owner')}: <@${ownerId}>`,
      `┊${T('access')}: **${T(locked ? 'closed' : 'open')}**`,
      `┊${T('visibility')}: **${T(hidden ? 'hidden' : 'visible')}**`,
      `╰${T('size')}: **${limit ? T('people', { n: limit }) : T('noLimit')}**`,
    ].join('\n'));
  if (canDraw()) embed.setImage('attachment://room.png');
  const button = (id, label, emoji, style = ButtonStyle.Secondary) => new ButtonBuilder()
    .setCustomId(`vc:${id}:${ownerId}`).setLabel(label).setEmoji({ name: emoji }).setStyle(style);
  const select = (id) => new ActionRowBuilder().addComponents(new UserSelectMenuBuilder()
    .setCustomId(`vc:${id}:${ownerId}`).setPlaceholder(T(id)));
  return {
    embeds: [embed],
    components: [
      new ActionRowBuilder().addComponents(
        button('rename', T('rename'), '✏️'),
        button('limit', T('limit'), '👥'),
        button('lock', T(locked ? 'unlock' : 'lock'), locked ? '🔓' : '🔒'),
        button('hide', T(hidden ? 'show' : 'hide'), hidden ? '👁️' : '🙈'),
        button('claim', T('claim'), '👑', ButtonStyle.Success),
      ),
      select('kick'),
      select('allow'),
      select('transfer'),
    ],
    allowedMentions: { parse: [] },
  };
}

const panelFor = (channel, ownerId) => roomPanel(ownerId, roomState(channel));

async function createRoom(guild, {
  name, ownerId, memberIds = [ownerId], isPrivate = false, userLimit = 0,
}) {
  const setup = await ensureSetup(guild);
  if (!setup) throw userError(tr.lang('hu', 'notSet'), tr.lang('en', 'notSet'));
  const overwrites = [
    ...memberIds.map((id) => ({ id, allow: MEMBER_ACCESS })),
    { id: guild.client.user.id, allow: BOT_ACCESS },
  ];
  if (isPrivate) {
    overwrites.push({
      id: guild.roles.everyone.id,
      deny: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.Connect],
    });
  }
  const room = await guild.channels.create({
    name, type: ChannelType.GuildVoice, parent: setup.categoryId, userLimit, permissionOverwrites: overwrites,
  });
  const panel = roomPanel(ownerId, { locked: isPrivate, hidden: isPrivate, limit: userLimit });
  const banner = await roomBanner();
  if (banner) panel.files = [new AttachmentBuilder(banner, { name: 'room.png' })];
  await room.send(panel).catch((error) => console.error('Nem sikerült a szoba panelje:', error.message));
  // Ha senki nem lép be, a szoba ne maradjon ott.
  setTimeout(() => deleteIfEmpty(room).catch(console.error), emptyTimeoutMinutes * 60000);
  return room;
}

module.exports = {
  createRoom, deleteIfEmpty, ensureSetup, isTempRoom, panelFor, roomPanel, roomState,
};
