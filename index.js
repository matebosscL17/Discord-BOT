const fs = require('node:fs');
const path = require('node:path');
const { ActivityType, Client, Events, GatewayIntentBits, MessageFlags, Partials } = require('discord.js');
const config = require('./src/config');
const settings = require('./settings');
const { errorMessage } = require('./src/utils');
const moduleSwitch = require('./src/moduleSwitch');
const { notify } = require('./src/notify');

// Minden .js fájl a src/modules mappából automatikusan betöltődik.
// Ha egy modul hibás, a többi akkor is elindul.
const modulesDir = path.join(__dirname, 'src', 'modules');
const modules = [];
// A játékos részek (csapatkereső, Most játszik, játékrangok) a settings.js gameFeatures kapcsolójával kapcsolhatók ki.
const GAME_MODULES = ['lfg.js', 'nowplaying.js', 'roles.js'];
const skipped = settings.gameFeatures === false ? GAME_MODULES : [];
for (const file of fs.readdirSync(modulesDir).filter((name) => name.endsWith('.js') && !skipped.includes(name)).sort()) {
  try {
    modules.push({ file, ...require(path.join(modulesDir, file)) });
  } catch (error) {
    console.error(`Nem sikerült betölteni: ${file}`, error);
  }
}

const handlers = new Map();
const handlerOwner = new Map(); // kezelő → modul fájl (a modul kapcsolókhoz)
for (const { file, handlers: moduleHandlers = {} } of modules) {
  for (const [key, handler] of Object.entries(moduleHandlers)) {
    if (handlers.has(key)) console.warn(`Ütközés: a(z) "${key}" kétszer szerepel (${file}).`);
    handlers.set(key, handler);
    handlerOwner.set(handler, file);
  }
}
const dmPrefixes = modules.flatMap((module) => module.dmPrefixes ?? []);
const commandGroups = modules.map((module) => ({
  file: module.file,
  commands: (module.commands ?? []).map((command) => command.toJSON()),
}));
const commands = commandGroups.flatMap((group) => group.commands);

const intents = new Set([GatewayIntentBits.Guilds]);
for (const module of modules) (module.intents?.() ?? []).forEach((intent) => intents.add(intent));

const client = new Client({
  intents: [...intents],
  // A privát üzenetekhez kell (pl. a partner szöveget privátban küldik).
  partials: [Partials.Channel],
  presence: { activities: [{ name: settings.status, type: ActivityType.Watching }] },
});
// Sok modul figyeli ugyanazt az eseményt (pl. indulás), ez nem hiba: így nem ír felesleges figyelmeztetést.
client.setMaxListeners?.(50);
const context = { commands, commandGroups };

// "ticket:open:hiba" esetén a "ticket:open" kezelő fut, és a "hiba" paraméterként érkezik.
function resolveHandler(id) {
  const parts = id.split(':');
  for (let length = parts.length; length > 0; length -= 1) {
    const handler = handlers.get(parts.slice(0, length).join(':'));
    if (handler) return { handler, args: parts.slice(length) };
  }
  return null;
}

client.once(Events.ClientReady, async (readyClient) => {
  try {
    await readyClient.application.commands.set(commands, config.guildId);
    console.log(`A bot elindult: ${readyClient.user.tag}`);
    console.log(`Modulok: ${modules.map((module) => module.file).join(', ')}`);
    console.log(`Parancsok: ${commands.length}`);
  } catch (error) {
    console.error('Nem sikerült regisztrálni a parancsokat. Jó a GUILD_ID?', error);
  }
});

client.on(Events.InteractionCreate, async (interaction) => {
  // Automatikus kiegészítés (gépelés közbeni javaslatok): "<parancs>:autocomplete" kezelő.
  if (interaction.isAutocomplete?.()) {
    const handler = handlers.get(`${interaction.commandName}:autocomplete`);
    if (handler && interaction.inGuild()) await handler(interaction, [], context).catch(() => interaction.respond([]).catch(() => {}));
    return;
  }
  const id = interaction.isChatInputCommand() ? interaction.commandName : interaction.customId;
  // Privát üzenetben csak az erre kijelölt gombok működnek (pl. a vouch csillagai).
  if (!id || (!interaction.inGuild() && !dmPrefixes.some((prefix) => id.startsWith(prefix)))) return;
  const match = resolveHandler(id);
  if (!match) return;
  // A vezérlőpulton kikapcsolt modul nem válaszol érdemben.
  const owner = handlerOwner.get(match.handler);
  if (owner && !moduleSwitch.isOn(owner)) {
    const hu = !String(interaction.locale ?? '').startsWith('en');
    await interaction.reply({ content: hu ? '⏸️ Ez a funkció most ki van kapcsolva.' : '⏸️ This feature is turned off right now.', flags: MessageFlags.Ephemeral }).catch(() => {});
    return;
  }

  try {
    await match.handler(interaction, match.args, context);
  } catch (error) {
    // A Discord 3 másodpercet ad a válaszra. Ha lejárt, erre már válaszolni sem lehet.
    if (error.code === 10062) {
      console.warn(`Késett a válasz (${id}). Lassú a net, vagy a bot két helyen fut egyszerre.`);
      return;
    }
    console.error(`Hiba itt: ${id}`, error);
    const message = errorMessage(error, interaction.locale);
    const send = interaction.deferred || interaction.replied
      ? interaction.editReply(message)
      : interaction.reply({ content: message, flags: MessageFlags.Ephemeral });
    await send.catch(console.error);
  }
});

for (const { file, events = {} } of modules) {
  for (const [event, listener] of Object.entries(events)) {
    // Az indulás (ready) mindig lefut, a többi esemény csak bekapcsolt modulnál.
    client.on(event, (...args) => {
      if (event !== Events.ClientReady && !moduleSwitch.isOn(file)) return;
      Promise.resolve(listener(...args)).catch(console.error);
    });
  }
}

client.on(Events.Error, console.error);
process.on('unhandledRejection', console.error);

// Push értesítés, ha a bot elindul, leáll vagy elveszti a kapcsolatot.
client.once(Events.ClientReady, () => notify('bot', '✅ Penthouse bot', 'A bot elindult és fut. / The bot is running.', { tags: ['white_check_mark'], priority: 2 }));
client.on(Events.ShardDisconnect, () => notify('bot', '⚠️ Penthouse bot', 'A bot elvesztette a kapcsolatot a Discorddal. / The bot lost its Discord connection.', { tags: ['warning'], priority: 4 }));
process.on('uncaughtException', async (error) => {
  console.error('Váratlan hiba, a bot leáll:', error);
  await notify('bot', '🛑 Penthouse bot leállt', `Váratlan hiba / Crash: ${error?.message ?? error}`, { tags: ['rotating_light'], priority: 5 });
  process.exit(1);
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.once(signal, async () => {
    await notify('bot', '⏹️ Penthouse bot', 'A bot leállt vagy újraindul. / The bot stopped or is restarting.', { tags: ['stop_button'], priority: 3 });
    await client.destroy();
    process.exit(0);
  });
}

client.login(config.token).catch((error) => {
  if (/disallowed intents/i.test(error.message)) {
    console.error('Be kell kapcsolni egy intentet a Discord fejlesztői oldalán, a Bot fülön: '
      + 'SERVER MEMBERS INTENT (védelem, meghívások, üdvözlés), PRESENCE INTENT (Most játszik panel) '
      + 'vagy MESSAGE CONTENT INTENT (ticket mentéshez).');
    // Ha az automod kérte a MESSAGE CONTENT INTENT-et, a bot újraindul nélküle (a vezérlőpult jelzi, mit kell bekapcsolni).
    const automod = modules.find((module) => module.file === 'automod.js');
    const { writeJson } = require('./src/store');
    if (automod && intents.has(GatewayIntentBits.MessageContent) && !automod.contentBlocked()) {
      writeJson(automod.FALLBACK_FILE, { noContent: true, time: Date.now() });
      console.error('A MESSAGE CONTENT INTENT nincs bekapcsolva, ezért a link- és szószűrő nélkül indulok újra. '
        + 'Kapcsold be a fejlesztői oldal Bot fülén, majd a vezérlőpulton az Automod oldalon nyomd meg az "Újrapróbálás" gombot.');
      setTimeout(() => process.exit(1), 500);
      return;
    }
    // Ha be van kapcsolva a vezérlőpult, az tovább fut, így ott ki lehet kapcsolni a funkciót.
    const dashboard = modules.find((module) => module.file === 'dashboard.js');
    if (dashboard?.rescue?.(client, 'intents')) return;
  } else if (error.code === 'TokenInvalid') {
    console.error('Rossz a token. Kérj újat a Reset Token gombbal, és írd be újra.');
  } else {
    console.error('Nem sikerült elindulni:', error);
  }
  process.exit(1);
});
