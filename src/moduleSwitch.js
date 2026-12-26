// Modul be/ki kapcsolók: a vezérlőpulton egy kapcsolóval, újraindítás nélkül kikapcsolható funkciók.
// A kikapcsolt modul parancsai "ki van kapcsolva" választ adnak, az eseményei (üzenet, belépés...) nem futnak.
const settings = require('../settings');
const overrides = require('./overrides');

// file → [ikon, magyar név, angol név, magyar leírás, angol leírás]
const MODULES = {
  'tickets.js': ['🎫', 'Ticketek', 'Tickets', 'Ticket panel, privát segítség csatornák', 'Ticket panel, private help channels'],
  'shop.js': ['🛍️', 'Shop', 'Shop', 'Rendelések, készlet, vouch, kívánságlista, pontok', 'Orders, stock, vouches, wishlist, points'],
  'levels.js': ['🏙️', 'Emeletek', 'Floors', 'Szintrendszer XP-vel', 'Level system with XP'],
  'afk.js': ['💤', 'AFK', 'AFK', '/afk parancs', '/afk command'],
  'birthdays.js': ['🎂', 'Születésnapok', 'Birthdays', 'Felköszöntés és szülinapos rang', 'Greetings and birthday role'],
  'applications.js': ['📋', 'Jelentkezések', 'Applications', 'Admin / moderátor lapok, TGF', 'Admin / moderator forms, TGF'],
  'partners.js': ['🤝', 'Partnerek', 'Partners', 'Partnerkérelmek és fórum', 'Partner requests and forum'],
  'automod.js': ['🧹', 'Automod', 'Automod', 'Linkszűrő, csúnya szó szűrő, új fiókok', 'Link filter, bad words, new accounts'],
  'security.js': ['🛡️', 'Védelem', 'Protection', 'Raid, spam, anti-nuke', 'Raid, spam, anti-nuke'],
  'welcome.js': ['👋', 'Üdvözlés', 'Welcome', 'Üdvözlő kép és búcsú', 'Welcome image and goodbye'],
  'voice.js': ['🔊', 'Ideiglenes szobák', 'Temp rooms', 'Saját hangcsatornák', 'Own voice rooms'],
  'invites.js': ['📨', 'Meghívások', 'Invites', 'Ki kit hívott meg', 'Who invited whom'],
  'bump.js': ['⏫', 'Bump', 'Bump', 'DISBOARD emlékeztető', 'DISBOARD reminder'],
  'suggestions.js': ['💡', 'Ötletek', 'Suggestions', '/otlet parancs', '/suggest command'],
  'clips.js': ['🎬', 'Klipfal', 'Clip wall', 'Klipek beküldése', 'Clip submissions'],
  'team.js': ['📊', 'Csapat-statisztika', 'Team stats', '/csapat-stat', '/team-stats'],
  'counters.js': ['🔢', 'Számlálók', 'Counters', 'Számláló csatornanevek', 'Counter channel names'],
  'schedules.js': ['⏰', 'Időzített üzenetek', 'Scheduled messages', 'Heti és egyszeri bejelentések', 'Weekly and one-time announcements'],
  'rolemenus.js': ['🎛️', 'Rangmenük', 'Role menus', 'Gombos rangválasztó panelek', 'Button role pickers'],
  'autoupdate.js': ['🔄', 'Automatikus frissítés', 'Auto update', 'Frissítés a GitHubról', 'Updates from GitHub'],
  'staffpanel.js': ['🛎️', 'Csapat online panel', 'Team online panel', 'Ki elérhető most a csapatból', 'Who from the team is available'],
  'customcommands.js': ['⌨️', 'Egyedi parancsok', 'Custom commands', '/info válaszok', '/info replies'],
  'utility.js': ['🧰', 'Hasznos parancsok', 'Utility commands', 'Avatar, szerver infó, stb.', 'Avatar, server info, etc.'],
};

const disabled = () => new Set((settings.disabledModules ?? []).map(String));
const isOn = (file) => !MODULES[file] || !disabled().has(file);

// Élőben kapcsol (a futó beállításban is), és elmenti, hogy újraindítás után is így maradjon.
function set(file, on) {
  if (!MODULES[file]) return false;
  const list = disabled();
  if (on) list.delete(file); else list.add(file);
  settings.disabledModules = [...list];
  overrides.setValues({ disabledModules: settings.disabledModules });
  return true;
}

const list = () => Object.entries(MODULES).map(([file, [icon, hu, en, descHu, descEn]]) => ({
  file, icon, name: [hu, en], desc: [descHu, descEn], on: isOn(file),
}));

module.exports = { MODULES, isOn, list, set };
