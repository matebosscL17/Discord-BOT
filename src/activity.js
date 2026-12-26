// Aktivitás: ki hány üzenetet írt és hány percet töltött hangcsatornában, naponként.
// Ebből dolgozik a csapat-statisztika. A memóriában gyűjti, és percenként menti (kíméli a telefont).
const { readJson, writeJson } = require('./store');

const FILE = 'activity';
const KEEP_DAYS = 120;
const TIME_ZONE = 'Europe/Budapest';
let cache = null;
let dirty = false;

const dayKey = (time = Date.now()) => new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE }).format(time);
const hourFormat = new Intl.DateTimeFormat('en-GB', { timeZone: TIME_ZONE, hour: '2-digit', hourCycle: 'h23' });
const hourOf = (time = Date.now()) => Number(hourFormat.format(time)) % 24;

function data() {
  cache ??= readJson(FILE, { days: {} });
  return cache;
}

function bump(userId, field, amount) {
  const days = data().days;
  const day = (days[dayKey()] ??= {});
  const entry = (day[userId] ??= { m: 0, v: 0 });
  entry[field] += amount;
  // Óránkénti összesítés a hőtérképhez (ki írt, nem számít, csak hogy mikor).
  const hours = ((data().hours ??= {})[dayKey()] ??= { m: Array(24).fill(0), v: Array(24).fill(0) });
  hours[field][hourOf()] += amount;
  dirty = true;
}

const addMessage = (userId) => bump(userId, 'm', 1);
const addVoiceMinutes = (userId, minutes = 1) => bump(userId, 'v', minutes);

function flush() {
  if (!dirty) return;
  const days = data().days;
  const oldest = dayKey(Date.now() - KEEP_DAYS * 86400000);
  for (const key of Object.keys(days)) if (key < oldest) delete days[key];
  for (const key of Object.keys(data().hours ?? {})) if (key < oldest) delete data().hours[key];
  writeJson(FILE, data());
  dirty = false;
}

// Összesítés az utolsó N napra: { userId: { messages, voiceMinutes, activeDays } }
function totals(sinceDays) {
  const from = dayKey(Date.now() - (sinceDays - 1) * 86400000);
  const result = {};
  for (const [key, users] of Object.entries(data().days)) {
    if (key < from) continue;
    for (const [userId, entry] of Object.entries(users)) {
      const sum = (result[userId] ??= { messages: 0, voiceMinutes: 0, activeDays: 0 });
      sum.messages += entry.m;
      sum.voiceMinutes += entry.v;
      if (entry.m || entry.v) sum.activeDays += 1;
    }
  }
  return result;
}

// Hőtérkép: hét napja (hétfő = 0) × óra (0–23), üzenetek és hangcsatorna-percek az utolsó N napból.
function heatmap(sinceDays = 28) {
  const from = dayKey(Date.now() - (sinceDays - 1) * 86400000);
  const grid = () => Array.from({ length: 7 }, () => Array(24).fill(0));
  const result = { m: grid(), v: grid(), days: 0 };
  for (const [key, hours] of Object.entries(data().hours ?? {})) {
    if (key < from) continue;
    result.days += 1;
    const weekday = (new Date(`${key}T12:00:00Z`).getUTCDay() + 6) % 7;
    for (let hour = 0; hour < 24; hour += 1) {
      result.m[weekday][hour] += hours.m?.[hour] ?? 0;
      result.v[weekday][hour] += hours.v?.[hour] ?? 0;
    }
  }
  return result;
}

setInterval(flush, 60000).unref?.();
// Kilépéskor (újraindítás, frissítés) is ment, a writeJson szinkron, így itt is lefut.
process.once('exit', flush);

module.exports = { addMessage, addVoiceMinutes, totals, heatmap, flush, dayKey, hourOf, TIME_ZONE };
