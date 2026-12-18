const { Events } = require('discord.js');
const embedMessage = require('../embedMessage');
const config = require('../config');
const settings = require('../../settings');
const { readJson, writeJson } = require('../store');

// Időzített üzenetek: a vezérlőpulton beállított napokon és időpontban a bot kiküld egy üzenetet.
// A lista minden ellenőrzésnél frissen töltődik be, így mentés után azonnal él.
const FILE = 'scheduled';
const STATE_FILE = 'scheduled-state';
const TIME_ZONE = 'Europe/Budapest';
const CHECK_MS = 30000;
const CATCH_UP_MINUTES = 10; // ha ennyi percen belül indul újra a bot, még pótolja
const SNOWFLAKE = /^\d{15,22}$/;
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const load = () => readJson(FILE, []);

// Egy üzenet lehet heti (days + time) vagy egyszeri (date + time, pl. 2026-12-24 20:00).
function validateList(list) {
  if (!Array.isArray(list)) return null;
  return list.slice(0, 100).map((item, index) => {
    const time = String(item?.time ?? '');
    const date = /^\d{4}-\d{2}-\d{2}$/.test(String(item?.date ?? '')) ? String(item.date) : '';
    const days = Array.isArray(item?.days) ? [...new Set(item.days.map(Number).filter((day) => day >= 0 && day <= 6))] : [];
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time) || (!days.length && !date) || !SNOWFLAKE.test(String(item?.channelId))) return null;
    const spec = embedMessage.clean({ ...item, text: String(item?.text ?? '').slice(0, 2000) });
    if (!spec.text && !spec.title && !spec.image) return null;
    return {
      id: typeof item?.id === 'string' && /^[\w-]{1,40}$/.test(item.id) ? item.id : `s${Date.now().toString(36)}${index}`,
      enabled: item?.enabled !== false,
      channelId: String(item.channelId),
      date,
      days: date ? [] : days.sort(),
      time,
      ...spec,
      title: spec.title.slice(0, 100),
    };
  }).filter(Boolean);
}

const save = (list) => writeJson(FILE, validateList(list) ?? []);

// Budapesti idő szerint: nap (0 = vasárnap), dátum és percek éjfél óta.
function localNow(date = new Date()) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
    timeZone: TIME_ZONE, hourCycle: 'h23', weekday: 'short', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
  }).formatToParts(date).map(({ type, value }) => [type, value]));
  return {
    weekday: WEEKDAYS.indexOf(parts.weekday),
    date: `${parts.year}-${parts.month}-${parts.day}`,
    minutes: Number(parts.hour) * 60 + Number(parts.minute),
  };
}

function dueItems(list, now, state) {
  return list.filter((item) => {
    if (!item.enabled) return false;
    if (item.date ? item.date !== now.date : !item.days.includes(now.weekday)) return false;
    const [hour, minute] = item.time.split(':').map(Number);
    const target = hour * 60 + minute;
    const late = now.minutes - target;
    return late >= 0 && late <= CATCH_UP_MINUTES && state[item.id] !== now.date;
  });
}

// Egy üzenet kiküldése (az időzítő és a vezérlőpult „Küldés most” gombja is ezt használja).
async function sendItem(client, item) {
  const channel = await client.channels.fetch(item.channelId).catch(() => null);
  if (!channel || channel.guildId !== config.guildId) throw new Error('channel');
  await channel.send(embedMessage.build({ color: item.color ?? `#${(settings.color ?? 0xa855f7).toString(16).padStart(6, '0')}`, ...item }));
}

async function check(client) {
  const list = load();
  if (!list.length) return;
  const now = localNow();
  const state = readJson(STATE_FILE, {});
  const due = dueItems(list, now, state);
  for (const item of due) {
    state[item.id] = now.date; // előbb jelöli, hogy hiba esetén se küldje kétszer
    writeJson(STATE_FILE, state);
    await sendItem(client, item).catch((error) => console.error('Időzített üzenet hiba:', error.message));
  }
}

function start(client) {
  const run = () => !require('../moduleSwitch').isOn('schedules.js') ? null : check(client).catch((error) => console.error('Időzített üzenetek:', error.message));
  run();
  setInterval(run, CHECK_MS).unref?.();
}

module.exports = {
  events: { [Events.ClientReady]: start },
  load,
  save,
  validateList,
  sendItem,
  _internal: { localNow, dueItems, check },
};
