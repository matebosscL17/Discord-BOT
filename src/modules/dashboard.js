const fs = require('node:fs');
const http = require('node:http');
const nodePath = require('node:path');
const crypto = require('node:crypto');
const {
  ChannelType, Events, GatewayIntentBits, MessageFlags, PermissionFlagsBits, SlashCommandBuilder,
} = require('discord.js');
const { named } = require('../i18n');
const config = require('../config');
const settings = require('../../settings');
const overrides = require('../overrides');
const schema = require('../dashboard/schema');
const { loginPage, appPage } = require('../dashboard/page');
const customCommands = require('./customcommands');
const schedules = require('./schedules');
const nowPlaying = require('./nowplaying');
const levels = require('./levels');
const team = require('./team');
const birthdays = require('./birthdays');
const partners = require('./partners');
const ticketStats = require('../ticketStats');
const { readJson, writeJson } = require('../store');
const { version } = require('../../package.json');
const { welcomeImage } = require('../welcomeImage');
const { lanAddresses, tailscaleAddresses } = require('../lanAddress');
const tunnel = require('../tunnel');
const changeLog = require('../dashboard/history');
const moduleSwitch = require('../moduleSwitch');
const { notify } = require('../notify');
const phone = require('./phone');
const automod = require('./automod');
const shop = require('./shop');
const embedMessage = require('../embedMessage');
const roleMenus = require('./rolemenus');
const applications = require('./applications');
const autoUpdate = require('./autoupdate');
const staffPanel = require('./staffpanel');
const activity = require('../activity');

// Webes vezérlőpult. Bekapcsolás: a .env fájlba (vagy a hosting panelre) írd be a DASHBOARD_PASSWORD sort.
// Telefonon a böngészőben: http://localhost:3000  (a port a DASHBOARD_PORT-tal állítható)
// Más eszközről ugyanazon a Wi-Fi-n: http://<a telefon címe>:3000 (pl. http://192.168.1.20:3000).
// Ezt a vezérlőpulton lehet ki-be kapcsolni (Általános), vagy a .env DASHBOARD_HOST sorával felülírni.
const PASSWORD = process.env.DASHBOARD_PASSWORD?.trim();
const PORT = Number(process.env.DASHBOARD_PORT) || 3000;
const HOST = process.env.DASHBOARD_HOST?.trim() || (settings.dashboardLan === false ? '127.0.0.1' : '0.0.0.0');
const lanOn = () => HOST === '0.0.0.0';
const lanUrls = () => (lanOn() ? lanAddresses().map((item) => `http://${item.address}:${PORT}`) : []);
// Tailscale: állandó link a saját eszközeidről, bárhonnan (pl. http://penthouse:3000). A név a vezérlőpulton állítható.
const tsName = () => String(settings.tailscaleName ?? '').trim().toLowerCase().replace(/[^a-z0-9.-]/g, '');
const tsUrls = () => {
  if (!lanOn()) return [];
  const list = tsName() ? [`http://${tsName()}:${PORT}`] : [];
  for (const ip of tailscaleAddresses()) list.push(`http://${ip}:${PORT}`);
  return list;
};
const SESSION_MS = 7 * 24 * 3600000;
const MAX_BODY = 200 * 1024;
const MAX_ATTEMPTS = 5;
const ATTEMPT_WINDOW_MS = 5 * 60000;

const LOG_LINES = 300;
const HISTORY_DAYS = 120;
const SNOWFLAKE = /^\d{15,22}$/;
// Ikonok a "Hozzáadás a kezdőképernyőhöz" funkcióhoz.
const ICONS = Object.fromEntries(['icon-192.png', 'icon-512.png'].map((name) => {
  try {
    return [name, fs.readFileSync(nodePath.join(__dirname, '..', 'dashboard', name))];
  } catch {
    return [name, null];
  }
}));
const MANIFEST = JSON.stringify({
  name: 'Bot vezérlőpult', short_name: 'Vezérlőpult', start_url: '/', display: 'standalone',
  background_color: '#0b0b14', theme_color: '#0b0b14',
  icons: [{ src: '/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' }],
});
const DAY_MS = 24 * 3600000;

// A bot naplójának utolsó sorai, hogy a vezérlőpulton is látszódjanak (ne kelljen a Termuxban keresgélni).
const logs = [];
for (const level of PASSWORD ? ['log', 'warn', 'error'] : []) {
  const original = console[level].bind(console);
  console[level] = (...args) => {
    original(...args);
    const text = args.map((arg) => (arg instanceof Error ? arg.stack ?? arg.message : typeof arg === 'string' ? arg : JSON.stringify(arg) ?? String(arg))).join(' ');
    logs.push({ time: Date.now(), level, text: text.slice(0, 2000) });
    if (logs.length > LOG_LINES) logs.shift();
  };
}

const sessions = new Map(); // token -> lejárat
const attempts = new Map(); // ip -> időbélyegek
let server = null;
let savedSinceStart = false;
let startupError = null;

const safeEqual = (a, b) => {
  const left = crypto.createHash('sha256').update(String(a)).digest();
  const right = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(left, right);
};

function cookies(req) {
  return Object.fromEntries((req.headers.cookie ?? '').split(';').map((part) => part.trim().split('='))
    .filter(([key]) => key).map(([key, ...rest]) => [key, decodeURIComponent(rest.join('='))]));
}

function loggedIn(req) {
  const token = cookies(req).sid;
  const expires = token && sessions.get(token);
  if (!expires) return false;
  if (expires < Date.now()) {
    sessions.delete(token);
    return false;
  }
  return true;
}

function send(res, status, body, type = 'text/html; charset=utf-8', headers = {}) {
  res.writeHead(status, {
    'Content-Type': type,
    'Cache-Control': 'no-store',
    'X-Frame-Options': 'DENY',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'Content-Security-Policy': "default-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; script-src 'self' 'unsafe-inline'; img-src 'self' data: https://cdn.discordapp.com",
    ...headers,
  });
  res.end(body);
}

const json = (res, status, data) => send(res, status, JSON.stringify(data), 'application/json; charset=utf-8');

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY) {
        reject(new Error('too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function tooManyAttempts(ip) {
  const now = Date.now();
  const list = (attempts.get(ip) ?? []).filter((time) => now - time < ATTEMPT_WINDOW_MS);
  attempts.set(ip, list);
  // Ha az internetről sokan próbálkoznak, egy időre mindenkinek leáll a belépés (próbálgatás ellen).
  let total = 0;
  for (const times of attempts.values()) total += times.filter((time) => now - time < ATTEMPT_WINDOW_MS).length;
  return list.length >= MAX_ATTEMPTS || total >= 40;
}

// A jelenlegi értékek: a futó beállítások, rajta a még újraindítás előtt mentett módosításokkal.
function currentValues() {
  const merged = overrides.merge(settings, overrides.readOverrides());
  const values = Object.fromEntries(schema.fields.map((field) => [field.path, overrides.getValue(merged, field.path)]));
  // Ha a csatorna még csak a .env-ben van megadva, azt mutatja kiválasztottként.
  if (!values.welcomeChannelId && config.welcomeChannelId) values.welcomeChannelId = config.welcomeChannelId;
  return values;
}

async function guildData(client) {
  const guild = await client.guilds.fetch(config.guildId).catch(() => null);
  if (!guild) return { name: '?', channels: [], roles: [] };
  const channels = await guild.channels.fetch().catch(() => guild.channels.cache);
  const kinds = {
    [ChannelType.GuildText]: 'text', [ChannelType.GuildAnnouncement]: 'text', [ChannelType.GuildVoice]: 'voice', [ChannelType.GuildCategory]: 'category', [ChannelType.GuildForum]: 'forum',
  };
  return {
    name: guild.name,
    memberCount: guild.memberCount ?? 0,
    icon: guild.iconURL?.({ size: 64 }) ?? null,
    channels: [...channels.values()].filter((channel) => channel && kinds[channel.type])
      .sort((a, b) => (a.rawPosition ?? a.position ?? 0) - (b.rawPosition ?? b.position ?? 0))
      .map((channel) => ({ id: channel.id, name: channel.name, kind: kinds[channel.type] })),
    roles: [...guild.roles.cache.values()].filter((role) => role.id !== guild.id && !role.managed)
      .sort((a, b) => b.position - a.position)
      .map((role) => ({ id: role.id, name: role.name, color: role.hexColor ?? '#99aab5' })),
  };
}

// Élő adatok az áttekintő oldalhoz. Minden rész külön hibatűrő: ha valami hiányzik, az helyen üres marad.
async function liveStats(client) {
  const guild = await client.guilds.fetch(config.guildId).catch(() => null);
  const nameOf = (id) => guild?.members?.cache?.get(id)?.displayName ?? client.users?.cache?.get(id)?.username ?? null;
  const presenceOn = Boolean(client.options?.intents?.has?.(GatewayIntentBits.GuildPresences));
  const presences = presenceOn ? [...(guild?.presences?.cache?.values?.() ?? [])] : [];
  const players = presenceOn && guild ? nowPlaying._internal.playersByGame(guild) : {};
  const since = Date.now() - 7 * DAY_MS;

  const cases = readJson('mod-cases', { cases: [] }).cases;
  const bump = readJson('bump', { nextAt: 0, total: 0, lastUserId: null });
  const invites = readJson('invites', { inviters: {} });
  const security = readJson('security', { lockdown: null });
  const history = readJson('history', {});
  const ticketEvents = readJson('ticket-stats', { events: [] }).events;
  const ticketDays = [];
  for (let i = 13; i >= 0; i -= 1) {
    const date = dayKey(Date.now() - i * DAY_MS);
    ticketDays.push({ date, count: 0 });
  }
  for (const event of ticketEvents) {
    if (event.type !== 'open' || event.time < Date.now() - 15 * DAY_MS) continue;
    const day = ticketDays.find((item) => item.date === dayKey(event.time));
    if (day) day.count += 1;
  }

  return {
    version,
    bot: {
      tag: client.user?.tag ?? null,
      avatar: client.user?.displayAvatarURL?.({ size: 64 }) ?? null,
      online: Boolean(client.isReady?.()),
      ping: Math.max(0, Math.round(client.ws?.ping ?? 0)),
      uptime: client.uptime ?? 0,
      memoryMb: Math.round(process.memoryUsage().rss / 1048576),
    },
    guild: guild ? {
      name: guild.name,
      icon: guild.iconURL?.({ size: 128 }) ?? null,
      members: guild.memberCount ?? 0,
      boosts: guild.premiumSubscriptionCount ?? 0,
      online: presenceOn ? presences.filter((p) => !p.user?.bot && p.status && p.status !== 'offline').length : null,
    } : null,
    presenceOn,
    games: (settings.nowPlaying?.games ?? []).map((game) => ({
      id: game.id, label: game.label, emoji: game.emoji, players: (players[game.id] ?? []).length,
    })),
    tickets: ticketStats.summarize(since),
    cases: {
      week: cases.filter((item) => item.time >= since).length,
      recent: cases.slice(-5).reverse().map((item) => ({
        id: item.id, type: item.type, time: item.time, reason: item.reason ?? '', user: nameOf(item.userId) ?? item.userId, mod: nameOf(item.modId),
      })),
    },
    bump: { nextAt: bump.nextAt ?? 0, total: bump.total ?? 0, last: bump.lastUserId ? nameOf(bump.lastUserId) : null },
    invites: Object.entries(invites.inviters ?? {})
      .map(([id, item]) => ({ name: nameOf(id) ?? id, count: Math.max(0, (item.regular ?? 0) - (item.left ?? 0) - (item.fake ?? 0)) }))
      .filter((item) => item.count > 0).sort((a, b) => b.count - a.count).slice(0, 3),
    lockdown: Boolean(security.lockdown),
    history: Object.entries(history).sort(([a], [b]) => a.localeCompare(b)).slice(-30)
      .map(([date, item]) => ({ date, members: item.members, online: item.online ?? null })),
    ticketDays,
    phone: phone.status(client),
    ...penthouseStats(guild, nameOf),
  };
}

// Az új funkciók összefoglalója az áttekintő oldalra: emeletek, jelentkezések, születésnapok, csapat, AFK.
function penthouseStats(guild, nameOf) {
  const { levelOf, floorName, data: levelData } = levels._internal;
  const ranked = Object.entries(levelData().users).filter(([, entry]) => entry.xp > 0).sort((a, b) => b[1].xp - a[1].xp);
  const floors = ranked.slice(0, 5).map(([id, entry]) => {
    const level = levelOf(entry.xp).level;
    return { name: nameOf(id) ?? id, level, floor: [floorName(level, 'hu'), floorName(level, 'en')], xp: entry.xp };
  });
  let inVoice = 0;
  for (const channel of guild?.channels?.cache?.values?.() ?? []) {
    if (channel.isVoiceBased?.()) inVoice += [...(channel.members?.values?.() ?? [])].filter((member) => !member.user?.bot).length;
  }

  const apps = readJson('applications', { pending: {}, tgf: {} });
  const applications = {
    enabled: settings.applications?.enabled !== false,
    pending: Object.keys(apps.pending ?? {}).length,
    tgf: Object.values(apps.tgf ?? {}).map((app) => ({ name: nameOf(app.userId) ?? app.userId, position: app.position, at: app.at })),
  };

  const bd = readJson('birthdays', { users: {} });
  const upcoming = Object.entries(bd.users ?? {})
    .map(([id, b]) => ({ name: nameOf(id) ?? id, m: b.m, d: b.d, left: birthdays._internal.daysUntil(b.m, b.d) }))
    .sort((a, b) => a.left - b.left).slice(0, 4);

  let staff = { top: [], inactive: 0, total: 0 };
  try {
    const roles = team._internal.staffRoleIds();
    const members = [...(guild?.members?.cache?.values?.() ?? [])].filter((member) => !member.user?.bot && roles.some((id) => member.roles?.cache?.has(id)));
    const stats = team._internal.collect(7);
    const rows = members.map((member) => ({ member, s: stats[member.id] })).filter((row) => row.s);
    staff = {
      total: members.length,
      inactive: members.filter((member) => !stats[member.id] || team._internal.score(stats[member.id]) === 0).length,
      top: rows.sort((a, b) => team._internal.score(b.s) - team._internal.score(a.s)).slice(0, 3)
        .map(({ member, s }) => ({ name: member.displayName, closed: s.closed, claimed: s.claimed, warns: s.warns, messages: s.messages })),
    };
  } catch (error) {
    console.error('Vezérlőpult: csapat-statisztika hiba:', error.message);
  }

  const afk = Object.entries(readJson('afk', { users: {} }).users ?? {}).map(([id, entry]) => ({ name: nameOf(id) ?? id, since: entry.since }));
  return {
    floors: { enabled: settings.levels?.enabled !== false, top: floors, ranked: ranked.length, inVoice },
    applications,
    birthdays: { enabled: settings.birthdays?.enabled !== false, upcoming },
    staff,
    afk,
  };
}

// ---- Napi taglétszám-napló a grafikonokhoz ----
const dayKey = (time) => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Budapest' }).format(new Date(time));

async function recordHistory(client) {
  const guild = await client.guilds.fetch(config.guildId).catch(() => null);
  if (!guild) return;
  const presenceOn = Boolean(client.options?.intents?.has?.(GatewayIntentBits.GuildPresences));
  const online = presenceOn ? [...(guild.presences?.cache?.values?.() ?? [])].filter((p) => !p.user?.bot && p.status && p.status !== 'offline').length : null;
  const data = readJson('history', {});
  const today = dayKey(Date.now());
  const old = data[today] ?? {};
  data[today] = { members: guild.memberCount ?? old.members ?? 0, online: online === null ? old.online ?? null : Math.max(online, old.online ?? 0) };
  const keys = Object.keys(data).sort();
  for (const key of keys.slice(0, Math.max(0, keys.length - HISTORY_DAYS))) delete data[key];
  writeJson('history', data);
}

function startHistory(client) {
  const run = () => recordHistory(client).catch(() => {});
  run();
  setInterval(run, 30 * 60000).unref?.();
}

// ---- Tagkereső ----
async function searchMembers(client, query) {
  const guild = await client.guilds.fetch(config.guildId).catch(() => null);
  if (!guild || !query) return [];
  const found = SNOWFLAKE.test(query)
    ? [await guild.members.fetch(query).catch(() => null)].filter(Boolean)
    : [...(await guild.members.search({ query, limit: 10 }).catch(() => new Map())).values()];
  return found.map((member) => ({
    id: member.id, name: member.displayName, username: member.user?.username, avatar: member.displayAvatarURL?.({ size: 64 }) ?? null,
  }));
}

async function memberDetails(client, id) {
  if (!SNOWFLAKE.test(id ?? '')) return null;
  const guild = await client.guilds.fetch(config.guildId).catch(() => null);
  const member = guild ? await guild.members.fetch(id).catch(() => null) : null;
  const user = member?.user ?? await client.users.fetch(id).catch(() => null);
  if (!user) return null;
  const nameOf = (userId) => guild?.members?.cache?.get(userId)?.displayName ?? client.users?.cache?.get(userId)?.username ?? userId;
  const cases = readJson('mod-cases', { cases: [] }).cases.filter((item) => item.userId === id);
  const invites = readJson('invites', { members: {}, inviters: {} });
  const own = invites.inviters?.[id];
  const joinedVia = invites.members?.[id];
  return {
    id,
    name: member?.displayName ?? user.globalName ?? user.username,
    username: user.username,
    bot: Boolean(user.bot),
    avatar: (member ?? user).displayAvatarURL?.({ size: 128 }) ?? null,
    inServer: Boolean(member),
    createdAt: user.createdTimestamp ?? null,
    joinedAt: member?.joinedTimestamp ?? null,
    timeoutUntil: member?.communicationDisabledUntilTimestamp > Date.now() ? member.communicationDisabledUntilTimestamp : null,
    roles: member ? [...member.roles.cache.values()].filter((role) => role.id !== guild.id).sort((a, b) => b.position - a.position)
      .map((role) => ({ name: role.name, color: role.hexColor ?? '#99aab5' })) : [],
    warnings: cases.filter((item) => item.type === 'warn' && !item.cleared).length,
    cases: cases.slice(-10).reverse().map((item) => ({
      id: item.id, type: item.type, time: item.time, reason: item.reason ?? '', mod: item.modId ? nameOf(item.modId) : null,
    })),
    invited: own ? Math.max(0, (own.regular ?? 0) - (own.left ?? 0) - (own.fake ?? 0)) : 0,
    invitedBy: joinedVia?.inviterId ? nameOf(joinedVia.inviterId) : null,
    ...memberTimeline(id, nameOf),
  };
}

// Napló-kereső: minden, amit a bot egy tagról tud (szint, ticketek, jelentkezés, shop, automod, szülinap, AFK).
function memberTimeline(id, nameOf) {
  const { levelOf, floorName, data: levelData } = levels._internal;
  const lv = levelData().users?.[id];
  const ranked = Object.entries(levelData().users ?? {}).filter(([, entry]) => entry.xp > 0).sort((a, b) => b[1].xp - a[1].xp);
  const level = lv ? levelOf(lv.xp) : 0;
  const ticketEvents = readJson('ticket-stats', { events: [] }).events;
  const opened = ticketEvents.filter((event) => event.type === 'open' && event.userId === id);
  const apps = readJson('applications', { pending: {}, tgf: {}, lastRejected: {} });
  const application = Object.values(apps.pending ?? {}).find((app) => app.userId === id) ? 'pending'
    : Object.values(apps.tgf ?? {}).find((app) => app.userId === id) ? 'tgf'
      : apps.lastRejected?.[id] ? 'rejected' : null;
  const shopData = shop._internal.load();
  const orders = shopData.orders.list.filter((order) => order.userId === id);
  const hits = automod.hits().filter((hit) => hit.userId === id);
  const birthday = readJson('birthdays', { users: {} }).users?.[id] ?? null;
  const afk = readJson('afk', { users: {} }).users?.[id] ?? null;
  const events = [
    ...opened.map((event) => ({ time: event.time, kind: 'ticket', text: `#${String(event.ticket ?? '').padStart(4, '0')} · ${event.category ?? ''}` })),
    ...orders.map((order) => ({ time: order.createdAt, kind: 'order', text: `#${order.id} · ${order.name} ×${order.qty} · ${order.status}${order.vouch ? ` · ${'⭐'.repeat(order.vouch.stars)}` : ''}` })),
    ...hits.map((hit) => ({ time: hit.time, kind: `automod-${hit.type}`, text: hit.type === 'word' ? '•••' : (hit.text ?? '') })),
  ].sort((a, b) => b.time - a.time).slice(0, 40);
  return {
    level: lv ? { level, xp: lv.xp, floor: [floorName(level, 'hu'), floorName(level, 'en')], rank: ranked.findIndex(([userId]) => userId === id) + 1, messages: lv.messages ?? 0, voiceMinutes: lv.voiceMinutes ?? 0 } : null,
    tickets: opened.length,
    application,
    orders: { count: orders.length, done: orders.filter((order) => order.status === 'done').length, spent: orders.filter((order) => order.status === 'done').reduce((sum, order) => sum + (order.total || 0), 0), currency: settings.shop?.currency ?? 'Ft' },
    points: shopData.points?.[id] ?? 0,
    automod: hits.length,
    birthday: birthday ? { m: birthday.m ?? birthday.month, d: birthday.d ?? birthday.day } : null,
    afk: afk ? { since: afk.since ?? null, reason: afk.reason ?? '' } : null,
    timeline: events,
  };
}

// ---- Bejelentés ----
async function announce(client, body) {
  const spec = embedMessage.clean(body);
  if ((!spec.text && !spec.title && !spec.image) || !SNOWFLAKE.test(String(body.channelId))) return 'invalid';
  const channel = await client.channels.fetch(String(body.channelId)).catch(() => null);
  if (!channel || channel.guildId !== config.guildId || typeof channel.send !== 'function') return 'channel';
  await channel.send(embedMessage.build(spec));
  console.log(`Vezérlőpult: bejelentés elküldve (#${channel.name ?? channel.id}).`);
  return null;
}

function backup() {
  return {
    app: 'discord-bot-dashboard', version, created: new Date().toISOString(),
    settings: overrides.readOverrides(), commands: customCommands.load(), schedules: schedules.load(),
  };
}

function restore(data) {
  if (!data || data.app !== 'discord-bot-dashboard') return null;
  const values = {};
  for (const field of schema.fields) {
    const value = overrides.getValue(data.settings ?? {}, field.path);
    if (value === undefined) continue;
    const cleaned = schema.validate(field, value);
    if (cleaned !== null) values[field.path] = cleaned;
  }
  const commands = customCommands.validateList(data.commands) ?? [];
  const scheduleList = schedules.validateList(data.schedules) ?? [];
  if (Object.keys(values).length) {
    overrides.setValues(values);
    savedSinceStart = true;
  }
  if (Array.isArray(data.commands)) customCommands.save(commands);
  if (Array.isArray(data.schedules)) schedules.save(scheduleList);
  return { settings: Object.keys(values).length, commands: commands.length, schedules: scheduleList.length };
}

// A rangokat a settings.js-ben névvel is meg lehet adni (pl. 'Founder'): a vezérlőpult ezeket azonosítóra váltja.
function resolveRoleNames(values, roles) {
  for (const field of schema.fields.filter((item) => item.type === 'roles')) {
    values[field.path] = (values[field.path] ?? []).map((entry) => {
      const text = String(entry);
      if (roles.some((role) => role.id === text)) return text;
      return roles.find((role) => role.name.toLowerCase() === text.toLowerCase())?.id ?? text;
    });
  }
  return values;
}

// Kikapcsolt játékos részeknél a hozzájuk tartozó beállítások nem látszanak a vezérlőpulton.
const GAME_PATHS = ['lfgExpiryHours', 'lfgMaxReserves', 'nowPlaying.enabled', 'nowPlaying.channelId'];
const NO_GAME_LABELS = { tickets: ['🎫 Ticket és figyelmeztetések', '🎫 Tickets and warnings'], extras: ['📊 Számlálók', '📊 Counters'] };
function visibleSections() {
  if (settings.gameFeatures !== false) return schema.sections;
  return schema.sections.map((section) => ({
    ...section,
    label: NO_GAME_LABELS[section.id] ?? section.label,
    fields: section.fields.filter((field) => !GAME_PATHS.includes(field.path)),
  })).filter((section) => section.fields.length);
}

// Az élő szakaszok (automod, értesítések) beállításai mentés után azonnal életbe lépnek.
const LIVE_PATHS = new Set(schema.sections.flatMap((section) => section.fields.filter((field) => section.live || field.live).map((field) => field.path)));
function applyLive(values) {
  for (const [dotted, value] of Object.entries(values)) {
    if (!LIVE_PATHS.has(dotted)) continue;
    const keys = dotted.split('.');
    let node = settings;
    for (const key of keys.slice(0, -1)) {
      if (node[key] === null || typeof node[key] !== 'object') node[key] = {};
      node = node[key];
    }
    node[keys.at(-1)] = value;
  }
}

// Beállítások mentése a változásnaplóval együtt.
function saveValues(values, by, kind = 'settings') {
  const before = currentValues();
  const changes = Object.entries(values)
    .filter(([key, value]) => JSON.stringify(before[key]) !== JSON.stringify(value))
    .map(([key, value]) => ({ path: key, from: before[key] ?? null, to: value }));
  overrides.setValues(values);
  applyLive(values);
  return changeLog.record(by, kind, changes);
}

async function handleApi(req, res, client, path, url, by) {
  if (req.method === 'GET' && path === '/api/meta') {
    const guild = await guildData(client);
    return json(res, 200, {
      sections: visibleSections(),
      gameFeatures: settings.gameFeatures !== false,
      values: resolveRoleNames(currentValues(), guild.roles),
      guild,
      commands: customCommands.load(),
      schedules: schedules.load(),
      pm2: process.env.pm_id !== undefined,
      savedSinceStart,
      startupError,
      lan: { on: lanOn(), urls: lanUrls(), port: PORT, fromEnv: Boolean(process.env.DASHBOARD_HOST?.trim()) },
      remote: remoteInfo(),
      tailscale: { on: lanOn(), name: tsName(), urls: tsUrls(), ips: tailscaleAddresses(), port: PORT },
      livePaths: [...LIVE_PATHS],
      modules: moduleSwitch.list(),
      contentBlocked: automod.contentBlocked(),
      appWindows: { moderator: applications.windowOf('moderator'), admin: applications.windowOf('admin') },
      bot: { tag: client.user?.tag, ping: Math.round(client.ws?.ping ?? 0), uptime: client.uptime ?? 0 },
    });
  }
  if (req.method === 'GET' && path === '/api/lan-qr') {
    // QR kód a helyi címhez, hogy egy másik telefonnal be lehessen olvasni.
    const which = url.searchParams.get('i');
    const target = which === 'r' ? tunnel.info().url : which === 't' ? tsUrls()[0] : lanUrls()[Number(which) || 0];
    let svg = null;
    try {
      if (target) svg = await require('qrcode').toString(target, { type: 'svg', margin: 1, color: { dark: '#0b0b14', light: '#ffffff' } });
    } catch {
      svg = null;
    }
    return svg ? send(res, 200, svg, 'image/svg+xml') : json(res, 404, { error: 'qr' });
  }
  if (req.method === 'GET' && path === '/api/welcome-preview') {
    const guild = client.guilds.cache.get(config.guildId);
    const png = await welcomeImage(url.searchParams.get('name')?.slice(0, 40) || 'Bence', guild?.memberCount || 1247).catch(() => null);
    return png ? send(res, 200, png, 'image/png') : json(res, 503, { error: 'canvas' });
  }
  if (req.method === 'GET' && path === '/api/stats') return json(res, 200, await liveStats(client));
  if (req.method === 'GET' && path === '/api/partners') {
    const data = partners._internal.load();
    const guild = client.guilds.cache.get(config.guildId);
    const nameOf = (id) => guild?.members.cache.get(id)?.displayName ?? null;
    return json(res, 200, {
      enabled: settings.partners?.enabled !== false,
      channelSet: Boolean(settings.partners?.channelId || settings.partners?.forumChannelId),
      requests: Object.entries(data.requests ?? {}).map(([id, r]) => ({
        id, name: r.name, icon: r.icon, members: r.members, online: r.online, invite: r.invite,
        description: r.description, reason: r.reason, requester: nameOf(r.userId) ?? r.userId, at: r.at,
      })).sort((a, b) => b.at - a.at),
      partners: (data.partners ?? []).map((p) => ({
        guildId: p.guildId, name: p.name, icon: p.icon ?? null, members: p.members ?? null, invite: p.invite,
        description: p.description ?? '', rep: nameOf(p.userId) ?? p.userId, at: p.at,
      })).sort((a, b) => (b.at ?? 0) - (a.at ?? 0)),
    });
  }
  if (req.method === 'GET' && path === '/api/logs') return json(res, 200, { lines: logs });
  if (req.method === 'GET' && path === '/api/history') {
    const labelOf = new Map(schema.fields.map((field) => [field.path, field.label]));
    const moduleNames = Object.fromEntries(moduleSwitch.list().map((item) => [`module:${item.file}`, item.name]));
    return json(res, 200, {
      list: changeLog.list(150).map((entry) => ({
        ...entry,
        changes: entry.changes.map((change) => ({ ...change, label: labelOf.get(change.path) ?? moduleNames[change.path] ?? [change.path, change.path] })),
      })),
    });
  }
  if (req.method === 'GET' && path === '/api/shop') {
    const guild = await client.guilds.fetch(config.guildId).catch(() => null);
    const nameOf = (id) => guild?.members?.cache?.get(id)?.displayName ?? client.users?.cache?.get(id)?.username ?? id;
    return json(res, 200, shop.summary(nameOf));
  }
  if (req.method === 'GET' && path === '/api/rolemenus') return json(res, 200, { list: roleMenus.load() });
  if (req.method === 'GET' && path === '/api/staff') return json(res, 200, staffPanel.snapshot(client));
  if (req.method === 'GET' && path === '/api/heatmap') {
    const days = [7, 28, 90].includes(Number(url.searchParams.get('days'))) ? Number(url.searchParams.get('days')) : 28;
    activity.flush();
    return json(res, 200, { ...activity.heatmap(days), range: days });
  }
  if (req.method === 'GET' && path === '/api/update') return json(res, 200, autoUpdate.status());
  if (req.method === 'GET' && path === '/api/phone') return json(res, 200, phone.status(client));
  if (req.method === 'GET' && path === '/api/automod') {
    const guild = await client.guilds.fetch(config.guildId).catch(() => null);
    const nameOf = (id) => guild?.members?.cache?.get(id)?.displayName ?? client.users?.cache?.get(id)?.username ?? id;
    const list = automod.hits();
    const week = Date.now() - 7 * DAY_MS;
    return json(res, 200, {
      week: {
        link: list.filter((h) => h.type === 'link' && h.time > week).length,
        word: list.filter((h) => h.type === 'word' && h.time > week).length,
        newAccount: list.filter((h) => h.type === 'newAccount' && h.time > week).length,
        scam: list.filter((h) => h.type === 'scam' && h.time > week).length,
        spam: list.filter((h) => ['mentions', 'caps', 'emoji', 'duplicate'].includes(h.type) && h.time > week).length,
      },
      recent: list.slice(-25).reverse().map((h) => ({ ...h, name: nameOf(h.userId), text: h.type === 'word' || h.type === 'scam' ? '•••' : h.text })),
      contentBlocked: automod.contentBlocked(),
    });
  }
  if (req.method === 'GET' && path === '/api/members') return json(res, 200, { list: await searchMembers(client, url.searchParams.get('q')?.trim().slice(0, 50)) });
  if (req.method === 'GET' && path === '/api/member') {
    const details = await memberDetails(client, url.searchParams.get('id'));
    return details ? json(res, 200, details) : json(res, 404, { error: 'not found' });
  }
  if (req.method === 'GET' && path === '/api/backup') {
    return send(res, 200, JSON.stringify(backup(), null, 2), 'application/json; charset=utf-8', {
      'Content-Disposition': `attachment; filename="bot-mentes-${dayKey(Date.now())}.json"`,
    });
  }
  if (req.method !== 'POST') return json(res, 405, { error: 'method' });
  // Egyszerű védelem a más oldalakról érkező kérések ellen.
  if (req.headers['x-dashboard'] !== '1') return json(res, 403, { error: 'forbidden' });

  let body;
  try {
    body = JSON.parse(await readBody(req) || '{}');
  } catch {
    return json(res, 400, { error: 'bad json' });
  }

  if (path === '/api/settings') {
    const values = {};
    const errors = [];
    for (const [key, value] of Object.entries(body.values ?? {})) {
      const field = schema.byPath.get(key);
      const cleaned = field ? schema.validate(field, value) : null;
      if (cleaned === null) errors.push(key);
      else values[key] = cleaned;
    }
    if (errors.length) return json(res, 400, { error: 'invalid', fields: errors });
    saveValues(values, by);
    // Ha minden módosítás élő szakaszban volt, nem kell újraindítás.
    if (Object.keys(values).some((key) => !LIVE_PATHS.has(key))) savedSinceStart = true;
    json(res, 200, { ok: true, restarting: Boolean(body.restart) });
    if (body.restart) {
      console.log('Vezérlőpult: beállítások mentve, újraindítás...');
      setTimeout(() => process.exit(0), 800).unref?.();
    }
    return undefined;
  }
  if (path === '/api/history/undo') {
    const entry = changeLog.find(Number(body.id));
    if (!entry || entry.undoneBy) return json(res, 400, { error: 'invalid' });
    const values = {};
    const moduleChanges = [];
    for (const change of entry.changes) {
      if (change.path.startsWith('module:')) moduleChanges.push(change);
      else if (schema.byPath.has(change.path)) values[change.path] = change.from;
    }
    // A régi érték néha üres (null) volt: ilyenkor a settings.js alapértéke kerül vissza.
    const restorable = Object.fromEntries(Object.entries(values).filter(([, value]) => value !== null && value !== undefined));
    const undo = saveValues(restorable, by, 'undo') ?? changeLog.record(by, 'undo', []);
    for (const change of moduleChanges) {
      const file = change.path.slice('module:'.length);
      moduleSwitch.set(file, change.from === true);
      changeLog.record(by, 'undo', [{ path: change.path, from: change.to, to: change.from }]);
    }
    changeLog.markUndone(entry.id, undo?.id ?? true);
    const needsRestart = Object.keys(restorable).some((key) => !LIVE_PATHS.has(key));
    if (needsRestart) savedSinceStart = true;
    return json(res, 200, { ok: true, needsRestart });
  }
  if (path === '/api/modules') {
    const file = String(body.file ?? '');
    const on = body.on === true;
    if (!moduleSwitch.MODULES[file]) return json(res, 400, { error: 'invalid' });
    const was = moduleSwitch.isOn(file);
    moduleSwitch.set(file, on);
    if (was !== on) changeLog.record(by, 'module', [{ path: `module:${file}`, from: was, to: on }]);
    return json(res, 200, { ok: true, modules: moduleSwitch.list() });
  }
  if (path === '/api/notify/test') {
    const ok = await notify('test', '🔔 Penthouse bot', 'Működik! Innen kapod az értesítéseket. / It works! Notifications will arrive here.', { tags: ['bell'], force: true });
    return json(res, ok ? 200 : 400, { ok });
  }
  if (path === '/api/automod/retry') {
    writeJson(automod.FALLBACK_FILE, { noContent: false });
    json(res, 200, { ok: true });
    console.log('Vezérlőpult: MESSAGE CONTENT INTENT újrapróbálása, újraindítás...');
    setTimeout(() => process.exit(0), 800).unref?.();
    return undefined;
  }
  if (path === '/api/update/check') {
    try { await autoUpdate.check(); } catch (error) { return json(res, 400, { error: 'failed', detail: error.message.slice(0, 200), ...autoUpdate.status() }); }
    return json(res, 200, autoUpdate.status());
  }
  if (path === '/api/update/apply') {
    const result = await autoUpdate.apply(client, { reason: 'manual' });
    return json(res, result.ok ? 200 : 400, { ...result, ...autoUpdate.status() });
  }
  if (path === '/api/staff/panel') {
    if (!SNOWFLAKE.test(String(body.channelId ?? ''))) return json(res, 400, { error: 'invalid' });
    const result = await staffPanel.postPanel(client, String(body.channelId));
    return json(res, result.ok ? 200 : 400, result);
  }
  if (path === '/api/staff/duty') {
    if (!SNOWFLAKE.test(String(body.userId ?? ''))) return json(res, 400, { error: 'invalid' });
    staffPanel.setDuty(String(body.userId), Boolean(body.on));
    await staffPanel.refresh(client, true).catch(() => {});
    return json(res, 200, staffPanel.snapshot(client));
  }
  if (path === '/api/applications/panel') {
    if (!SNOWFLAKE.test(String(body.channelId ?? ''))) return json(res, 400, { error: 'invalid' });
    try { await applications.postPanelTo(client, String(body.channelId)); } catch { return json(res, 400, { error: 'failed' }); }
    return json(res, 200, { ok: true });
  }
  if (path === '/api/rolemenus/publish') {
    const result = await roleMenus.publish(client, body.menu ?? {});
    if (result.error) return json(res, 400, result);
    return json(res, 200, { ok: true, ...result });
  }
  if (path === '/api/rolemenus/remove') {
    return json(res, 200, { ok: await roleMenus.remove(client, String(body.id ?? '')) });
  }
  if (path === '/api/shop/products') {
    const list = await shop.saveProducts(client, body.list);
    if (!list) return json(res, 400, { error: 'invalid' });
    return json(res, 200, { ok: true, list });
  }
  if (path === '/api/shop/order') {
    if (!SNOWFLAKE.test(String(body.userId ?? ''))) return json(res, 400, { error: 'invalid' });
    try {
      const order = await shop.createOrder(client, { userId: String(body.userId), productId: String(body.productId ?? ''), qty: body.qty, note: String(body.note ?? '').slice(0, 500), by: 'dashboard' });
      return json(res, 200, { ok: true, order });
    } catch (error) {
      return json(res, 400, { error: error.code ?? 'failed', left: error.left });
    }
  }
  if (path === '/api/shop/status') {
    try {
      const order = await shop.setStatus(client, Number(body.id), String(body.status ?? ''), 'dashboard');
      return json(res, 200, { ok: true, order });
    } catch (error) {
      return json(res, 400, { error: error.code ?? 'failed' });
    }
  }
  if (path === '/api/shop/panel') {
    if (!['price', 'wish'].includes(body.kind) || !SNOWFLAKE.test(String(body.channelId ?? ''))) return json(res, 400, { error: 'invalid' });
    try { await shop.postPanel(client, body.kind, String(body.channelId)); } catch { return json(res, 400, { error: 'failed' }); }
    return json(res, 200, { ok: true });
  }
  if (path === '/api/shop/wish/remove') {
    await shop.removeWish(client, String(body.id ?? ''));
    return json(res, 200, { ok: true });
  }
  if (path === '/api/shop/points') {
    if (!SNOWFLAKE.test(String(body.userId ?? '')) || !Number.isFinite(Number(body.points))) return json(res, 400, { error: 'invalid' });
    return json(res, 200, { ok: true, points: shop.adjustPoints(String(body.userId), { set: Number(body.points) }) });
  }
  if (path === '/api/commands') {
    const list = customCommands.validateList(body.list);
    if (!list) return json(res, 400, { error: 'invalid' });
    customCommands.save(list);
    return json(res, 200, { ok: true, list });
  }
  if (path === '/api/schedules') {
    const list = schedules.validateList(body.list);
    if (!list) return json(res, 400, { error: 'invalid' });
    schedules.save(list);
    return json(res, 200, { ok: true, list });
  }
  if (path === '/api/schedules/send') {
    const [item] = schedules.validateList([body.item]) ?? [];
    if (!item) return json(res, 400, { error: 'invalid' });
    try {
      await schedules.sendItem(client, item);
    } catch {
      return json(res, 400, { error: 'send' });
    }
    return json(res, 200, { ok: true });
  }
  if (path.startsWith('/api/partners/')) {
    const guild = client.guilds.cache.get(config.guildId);
    if (!guild) return json(res, 503, { error: 'guild' });
    const who = client.user?.id ?? '0';
    const action = path.slice('/api/partners/'.length);
    let error = null;
    if (action === 'accept') error = await partners._internal.acceptRequest(guild, String(body.id), who, 'Vezérlőpult').catch(() => 'send');
    else if (action === 'reject') error = await partners._internal.rejectRequest(guild, String(body.id), who, 'Vezérlőpult', String(body.reason ?? '').slice(0, 500)).catch(() => 'send');
    else if (action === 'remove') error = (await partners._internal.removePartner(guild, String(body.guildId)).catch(() => null)) ? null : 'gone';
    else if (action === 'panel') {
      const channel = await guild.channels.fetch(String(body.channelId)).catch(() => null);
      error = channel?.send ? await channel.send(partners._internal.panelMessage()).then(() => null).catch(() => 'send') : 'channel';
    } else return json(res, 404, { error: 'unknown' });
    return error ? json(res, 400, { error }) : json(res, 200, { ok: true });
  }
  if (path === '/api/announce') {
    const error = await announce(client, body).catch(() => 'send');
    return error ? json(res, 400, { error }) : json(res, 200, { ok: true });
  }
  if (path === '/api/restore') {
    const result = restore(body.data);
    return result ? json(res, 200, { ok: true, ...result }) : json(res, 400, { error: 'invalid' });
  }
  if (path === '/api/restart') {
    json(res, 200, { ok: true });
    setTimeout(() => process.exit(0), 800).unref?.();
    return undefined;
  }
  return json(res, 404, { error: 'not found' });
}

const publicLog = new Map();
function publicHits(ip) {
  const now = Date.now();
  const list = (publicLog.get(ip) ?? []).filter((time) => now - time < 60000);
  list.push(now);
  publicLog.set(ip, list);
  if (publicLog.size > 2000) publicLog.clear();
  return list.length > 60;
}

async function publicStatus(client) {
  const guild = client.guilds?.cache?.get(config.guildId) ?? null;
  const presenceOn = Boolean(client.options?.intents?.has?.(GatewayIntentBits.GuildPresences));
  return {
    name: guild?.name ?? 'Penthouse',
    icon: guild?.iconURL?.({ size: 128 }) ?? null,
    online: Boolean(client.isReady?.()),
    ping: Math.max(0, Math.round(client.ws?.ping ?? 0)),
    uptime: client.uptime ?? 0,
    members: guild?.memberCount ?? null,
    membersOnline: presenceOn ? [...(guild?.presences?.cache?.values?.() ?? [])].filter((p) => !p.user?.bot && p.status && p.status !== 'offline').length : null,
    inVoice: guild ? [...guild.voiceStates.cache.values()].filter((state) => state.channelId && !state.member?.user?.bot).length : null,
    version,
    time: Date.now(),
  };
}

const escapeHtml = (text) => String(text ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function statusPage(data) {
  const up = data.uptime >= 86400000 ? `${Math.floor(data.uptime / 86400000)} nap ${Math.floor((data.uptime % 86400000) / 3600000)} óra` : `${Math.floor(data.uptime / 3600000)} óra ${Math.floor((data.uptime % 3600000) / 60000)} perc`;
  const tile = (value, hu, en) => (value === null || value === undefined ? '' : `<div class="t"><b>${escapeHtml(value)}</b><span>${hu}<br><small>${en}</small></span></div>`);
  return `<!doctype html><html lang="hu"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="refresh" content="30">
<title>${escapeHtml(data.name)} – állapot</title><link rel="icon" href="/icon-192.png"><style>
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:radial-gradient(900px 600px at 20% 0%,#3b0764,transparent),radial-gradient(800px 600px at 100% 100%,#083344,transparent),#07060d;color:#f5f3ff;font:16px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;padding:20px}
main{width:min(560px,100%);text-align:center;padding:32px 24px;border-radius:28px;background:linear-gradient(180deg,rgba(255,255,255,.1),rgba(255,255,255,.04));border:1px solid rgba(255,255,255,.14);backdrop-filter:blur(20px);box-shadow:0 30px 80px rgba(0,0,0,.5)}
img{width:84px;height:84px;border-radius:24px;box-shadow:0 0 0 3px #a855f7,0 0 40px rgba(168,85,247,.6)}
h1{margin:14px 0 4px;font-size:30px;background:linear-gradient(90deg,#f5f3ff,#d8b4fe,#67e8f9);-webkit-background-clip:text;background-clip:text;color:transparent}
.s{display:inline-flex;align-items:center;gap:10px;margin:10px 0 22px;padding:8px 18px;border-radius:999px;font-weight:800;background:${data.online ? 'rgba(34,197,94,.15)' : 'rgba(240,106,120,.15)'};border:1px solid ${data.online ? 'rgba(34,197,94,.5)' : 'rgba(240,106,120,.5)'}}
.s i{width:12px;height:12px;border-radius:50%;background:${data.online ? '#22c55e' : '#f06a78'};box-shadow:0 0 14px currentColor;animation:p 1.6s ease-in-out infinite;color:${data.online ? '#22c55e' : '#f06a78'}}
@keyframes p{50%{transform:scale(1.5);opacity:.6}}
.g{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px}
.t{padding:14px 8px;border-radius:18px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.08)}.t b{display:block;font-size:26px}.t span{font-size:13px;color:#c4b5fd}.t small{color:#94a3b8}
p{color:#94a3b8;font-size:13px;margin:18px 0 0}@media (prefers-reduced-motion:reduce){.s i{animation:none}}
</style></head><body><main>${data.icon ? `<img src="${escapeHtml(data.icon)}" alt="">` : ''}<h1>${escapeHtml(data.name)}</h1>
<div class="s"><i></i>${data.online ? 'A bot fut · Bot online' : 'A bot nem fut · Bot offline'}</div>
<div class="g">${tile(data.members, 'tag', 'members')}${tile(data.membersOnline, 'online', 'online')}${tile(data.inVoice, 'hangcsatornában', 'in voice')}${tile(data.online ? `${data.ping} ms` : null, 'válaszidő', 'latency')}${tile(data.online ? up : null, 'óta fut', 'uptime')}</div>
<p>v${escapeHtml(data.version)} · 30 másodpercenként frissül / refreshes every 30 seconds</p></main></body></html>`;
}

function createServer(client) {
  return http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      const path = url.pathname;
      // Az alagúton (Cloudflare) érkező kéréseknél a valódi IP a fejlécben van; csak helyi kapcsolatnál hiszünk neki.
      const local = /^(::1|127\.|::ffff:127\.)/.test(req.socket.remoteAddress ?? '');
      const ip = (local && req.headers['cf-connecting-ip']) || req.socket.remoteAddress || '?';
      const secure = local && (req.headers['x-forwarded-proto'] === 'https' || Boolean(req.headers['cf-connecting-ip']));

      // A telepíthető alkalmazás fájljai (nincs bennük titok, belépés nélkül is elérhetők).
      if (path === '/manifest.webmanifest') return send(res, 200, MANIFEST, 'application/manifest+json');
      if (ICONS[path.slice(1)]) return send(res, 200, ICONS[path.slice(1)], 'image/png', { 'Cache-Control': 'public, max-age=86400' });
      // Nyilvános állapotoldal (belépés nélkül): csak ártalmatlan számok. A vezérlőpulton kikapcsolható.
      if ((path === '/allapot' || path === '/status' || path === '/status.json') && settings.publicStatus !== false) {
        if (publicHits(ip)) return send(res, 429, 'Too many requests', 'text/plain');
        const data = await publicStatus(client);
        if (path === '/status.json') return send(res, 200, JSON.stringify(data), 'application/json; charset=utf-8', { 'Access-Control-Allow-Origin': '*', 'Cache-Control': 'no-store' });
        return send(res, 200, statusPage(data));
      }
      if (path === '/login' && req.method === 'POST') {
        if (tooManyAttempts(ip)) return send(res, 429, loginPage('wait'));
        const form = new URLSearchParams(await readBody(req));
        if (!safeEqual(form.get('password') ?? '', PASSWORD)) {
          attempts.get(ip).push(Date.now());
          return send(res, 401, loginPage('wrong'));
        }
        const token = crypto.randomBytes(32).toString('hex');
        sessions.set(token, Date.now() + SESSION_MS);
        return send(res, 303, '', 'text/plain', {
          Location: '/',
          'Set-Cookie': `sid=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${SESSION_MS / 1000}${secure ? '; Secure' : ''}`,
        });
      }
      if (path === '/logout' && req.method === 'POST') {
        sessions.delete(cookies(req).sid);
        return send(res, 303, '', 'text/plain', { Location: '/', 'Set-Cookie': 'sid=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0' });
      }
      if (!loggedIn(req)) {
        if (path.startsWith('/api/')) return json(res, 401, { error: 'login' });
        return send(res, 200, loginPage());
      }
      if (path.startsWith('/api/')) return await handleApi(req, res, client, path, url, changeLog.who(req, ip));
      if (path === '/' && req.method === 'GET') return send(res, 200, appPage());
      return send(res, 404, 'Not found', 'text/plain');
    } catch (error) {
      console.error('Vezérlőpult hiba:', error.message);
      if (!res.headersSent) json(res, 500, { error: 'server' });
      return undefined;
    }
  });
}

function start(client) {
  if (server) return;
  if (!PASSWORD) {
    console.log('Vezérlőpult kikapcsolva: írd be a .env fájlba a DASHBOARD_PASSWORD=... sort a bekapcsoláshoz.');
    return;
  }
  if (PASSWORD.length < 8) {
    console.warn('Vezérlőpult kikapcsolva: a DASHBOARD_PASSWORD legalább 8 karakter legyen.');
    return;
  }
  server = createServer(client);
  server.on('error', (error) => console.error(`Vezérlőpult: nem sikerült elindítani (${error.code ?? error.message}).`));
  server.listen(PORT, HOST, () => {
    console.log(`Vezérlőpult ezen a telefonon: http://localhost:${PORT}`);
    for (const link of tsUrls()) console.log(`Vezérlőpult Tailscale-en (állandó link): ${link}`);
    startRemote(client);
    if (!lanOn()) return void (HOST !== '127.0.0.1' && console.log(`Vezérlőpult: http://${HOST}:${PORT}`));
    const urls = lanUrls();
    if (urls.length) for (const url of urls) console.log(`Vezérlőpult másik eszközről (ugyanazon a Wi-Fi-n): ${url}`);
    else console.log(`Vezérlőpult másik eszközről: http://<a telefon IP-címe>:${PORT} (Wi-Fi beállítások → a hálózat adatai → IP-cím)`);
  });
}

// Elérés bárhonnan (Cloudflare alagút). Csak elég erős jelszóval indul, mert így az internetről is elérhető.
const remoteOn = () => settings.dashboardRemote !== false;
const REMOTE_MIN_PASSWORD = 10;
function startRemote(client) {
  if (!remoteOn()) return;
  if (PASSWORD.length < REMOTE_MIN_PASSWORD) {
    console.warn(`Elérés bárhonnan kikapcsolva: ehhez legalább ${REMOTE_MIN_PASSWORD} karakteres DASHBOARD_PASSWORD kell.`);
    return;
  }
  tunnel.start(PORT, async (address) => {
    // Az új címet privátban elküldi a szerver tulajdonosának (a cím minden indításkor más).
    const guild = client.guilds?.cache?.get(config.guildId);
    if (!guild?.ownerId) return;
    await client.users.send(guild.ownerId, `🌍 **Vezérlőpult bárhonnan / Dashboard from anywhere:**\n${address}\n-# Ugyanaz a jelszó kell. A cím a bot újraindításakor megváltozik. / Same password. The address changes when the bot restarts.`).catch(() => {});
  });
}
const remoteInfo = () => {
  if (!remoteOn()) return { on: false, status: 'off' };
  if (PASSWORD && PASSWORD.length < REMOTE_MIN_PASSWORD) return { on: true, status: 'weak', min: REMOTE_MIN_PASSWORD };
  return { on: true, ...tunnel.info() };
};

// Mentőmód: ha a bot nem tud belépni (pl. a vezérlőpulton bekapcsolt funkcióhoz hiányzik egy intent),
// a vezérlőpult akkor is elindul, így ott vissza lehet állítani a beállítást.
function rescue(client, reason) {
  if (!PASSWORD || PASSWORD.length < 8) return false;
  startupError = reason;
  start(client);
  console.log('A vezérlőpult mentőmódban fut: javítsd a beállítást, majd mentsd újraindítással.');
  return true;
}

// /vezerlopult: a tulajok megkapják, milyen címen nyitható meg a vezérlőpult másik eszközről.
async function dashboardLink(interaction) {
  const hu = String(interaction.locale).startsWith('hu');
  const owner = interaction.guild?.ownerId === interaction.user.id
    || (settings.ownerRoleIds ?? []).some((id) => interaction.member?.roles?.cache?.has(id));
  const reply = (content) => interaction.reply({ content, flags: MessageFlags.Ephemeral });
  if (!owner) return reply(hu ? 'Ezt csak a tulajok használhatják.' : 'Only the owners can use this.');
  if (!server) return reply(hu ? 'A vezérlőpult nem fut. Írd be a .env fájlba a DASHBOARD_PASSWORD sort.' : 'The dashboard is not running. Add DASHBOARD_PASSWORD to the .env file.');
  const lines = [hu ? `📱 **Ezen a telefonon:** http://localhost:${PORT}` : `📱 **On this phone:** http://localhost:${PORT}`];
  if (!lanOn()) {
    lines.push(hu ? '🔒 Más eszközről most nem érhető el. Kapcsold be a vezérlőpulton: Általános → „Más eszközről is elérhető”, majd indítsd újra a botot.'
      : '🔒 Not reachable from other devices right now. Turn it on in the dashboard: General → "Reachable from other devices", then restart the bot.');
  } else if (lanUrls().length) {
    lines.push(hu ? '💻 **Másik eszközről (ugyanazon a Wi-Fi-n):**' : '💻 **From another device (same Wi-Fi):**', ...lanUrls().map((u) => `╰ ${u}`));
  } else {
    lines.push(hu ? `💻 **Másik eszközről:** http://<a telefon IP-címe>:${PORT}\nAz IP-címet a telefon Wi-Fi beállításaiban találod (a hálózat adatainál).`
      : `💻 **From another device:** http://<the phone's IP address>:${PORT}\nYou can find the IP in the phone's Wi-Fi settings (network details).`);
  }
  if (tsUrls().length) lines.push(hu ? '🔒 **Tailscale (állandó link, a te eszközeidről bárhonnan):**' : '🔒 **Tailscale (fixed link, from your devices anywhere):**', ...tsUrls().map((u) => `╰ ${u}`));
  const remote = remoteInfo();
  if (remote.url) lines.push(hu ? `🌍 **Bárhonnan (interneten):** ${remote.url}` : `🌍 **From anywhere (internet):** ${remote.url}`);
  else if (remote.status === 'missing') lines.push(hu ? '🌍 Bárhonnan: telepítsd Termuxban: `pkg install cloudflared`, majd indítsd újra a botot.' : '🌍 From anywhere: install in Termux: `pkg install cloudflared`, then restart the bot.');
  else if (remote.status === 'weak') lines.push(hu ? `🌍 Bárhonnan: ehhez legalább ${remote.min} karakteres jelszó kell (DASHBOARD_PASSWORD).` : `🌍 From anywhere: needs a password of at least ${remote.min} characters.`);
  else if (remote.on) lines.push(hu ? '🌍 Bárhonnan: az alagút épp indul, próbáld újra fél perc múlva.' : '🌍 From anywhere: the tunnel is starting, try again in 30 seconds.');
  lines.push(hu ? '-# A belépéshez mindig kell a jelszó. Ne oszd meg senkivel.' : '-# The password is always needed. Do not share it.');
  return reply(lines.join('\n'));
}

module.exports = {
  commands: [
    named(new SlashCommandBuilder(), ['dashboard', 'Owners: dashboard link for this or another device'],
      ['vezerlopult', 'Tulajok: a vezérlőpult linkje ehhez vagy másik eszközhöz'])
      .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  ],
  handlers: { dashboard: dashboardLink },
  events: {
    [Events.ClientReady]: (client) => {
      startHistory(client);
      start(client);
    },
  },
  rescue,
  _internal: {
    createServer, sessions, recordHistory, restore, backup, dayKey,
  },
};
