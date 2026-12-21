const path = require('node:path');
const settings = require('../settings');

// A .env fájl betöltése. Ha a hosting panelen adod meg az értékeket, nem kell .env.
// iPhone-ról nem lehet .env nevű fájlt menteni, ezért env.txt vagy env néven is jó.
// A bot mappájában, az indítási mappában és az egy szinttel feljebb/lejjebb lévő mappákban is keresi.
const fs = require('node:fs');

const NAMES = ['.env', 'env.txt', 'env', '.env.txt', 'env.txt.txt', '.env.env'];
const botDir = path.join(__dirname, '..');
function candidateDirs() {
  const dirs = [botDir, process.cwd(), path.dirname(botDir)];
  for (const base of [botDir, process.cwd()]) {
    try {
      for (const entry of fs.readdirSync(base, { withFileTypes: true })) {
        if (entry.isDirectory() && !['node_modules', '.git', 'data', 'src', 'assets'].includes(entry.name)) dirs.push(path.join(base, entry.name));
      }
    } catch { /* nincs ilyen mappa */ }
  }
  return [...new Set(dirs)];
}

// A Windows/iPhone szerkesztők néha láthatatlan jeleket tesznek a fájl elejére (BOM), ezt kiszedjük.
function loadFile(file) {
  const text = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#') || !line.includes('=')) continue;
    const key = line.slice(0, line.indexOf('=')).trim().replace(/^export\s+/, '');
    let value = line.slice(line.indexOf('=') + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
    // Üres értéket nem írunk be, így egy másik (kitöltött) fájl még pótolhatja.
    if (key && value && !process.env[key]) process.env[key] = value;
  }
}

// Végignézi az összes helyet; az első kitöltött érték számít. Megáll, ha minden kötelező megvan.
const REQUIRED = ['DISCORD_TOKEN', 'GUILD_ID', 'CHANGELOG_CHANNEL_ID', 'SUPPORT_ROLE_ID'];
const found = [];
for (const dir of candidateDirs()) {
  for (const name of NAMES) {
    const file = path.join(dir, name);
    try {
      if (!fs.statSync(file).isFile()) continue;
      loadFile(file);
      found.push(file);
    } catch { /* nincs ilyen fájl */ }
  }
  if (REQUIRED.every((key) => process.env[key]?.trim())) break;
}
const loadedFrom = found[0] ?? null;

const env = (name) => process.env[name]?.trim() || undefined;

const config = {
  token: env('DISCORD_TOKEN'),
  guildId: env('GUILD_ID'),
  changelogChannelId: env('CHANGELOG_CHANNEL_ID'),
  supportRoleId: env('SUPPORT_ROLE_ID'),
  ticketCategoryId: env('TICKET_CATEGORY_ID'),
  logChannelId: env('LOG_CHANNEL_ID') ?? settings.logChannelId,
  changelogPingRoleId: env('CHANGELOG_PING_ROLE_ID'),
  // A vezérlőpulton választott csatorna az erősebb, ha nincs, a .env-ben megadott.
  welcomeChannelId: settings.welcomeChannelId || env('WELCOME_CHANNEL_ID'),
  autoRoleId: env('AUTO_ROLE_ID'),
  transcriptEnabled: env('ENABLE_TRANSCRIPT')?.toLowerCase() === 'true',
};

const required = {
  DISCORD_TOKEN: config.token,
  GUILD_ID: config.guildId,
  CHANGELOG_CHANNEL_ID: config.changelogChannelId,
  SUPPORT_ROLE_ID: config.supportRoleId,
};
const missing = Object.keys(required).filter((name) => !required[name]);
if (missing.length) {
  console.error(`Hiányzó beállítás: ${missing.join(', ')}. Nézd meg a .env fájlt!`);
  if (loadedFrom) {
    console.error(`Ezeket a fájlokat találtam: ${found.join(', ')}`);
    console.error('Benne vannak a sorok, de ezeknél az egyenlőségjel után nincs érték (vagy el van írva a név).');
  } else {
    console.error(`Nem találtam beállítás fájlt. A bot mappája: ${botDir}`);
    console.error(`Ide tedd a fájlt, .env vagy env.txt néven. Ezek a fájlok vannak most ott: ${(() => { try { return fs.readdirSync(botDir).join(', '); } catch { return '?'; } })()}`);
  }
  process.exit(1);
}
if (found.length && found.some((file) => path.dirname(file) !== botDir)) console.log(`Beállítások betöltve innen: ${found.join(', ')}`);

module.exports = config;
