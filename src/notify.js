// Push értesítés a telefonra az ingyenes ntfy appon keresztül (https://ntfy.sh).
// A telefonon: telepítsd az ntfy appot, iratkozz fel ugyanarra a témára (topic), amit a vezérlőpulton megadtál.
const settings = require('../settings');

const TOPIC_RE = /^[A-Za-z0-9_-]{6,64}$/;
const lastSent = new Map(); // ugyanaz az értesítés ne jöjjön 30 mp-en belül kétszer

const topic = () => String(settings.notify?.topic ?? '').trim();
const server = () => String(settings.notify?.server ?? 'https://ntfy.sh').trim().replace(/\/+$/, '') || 'https://ntfy.sh';
const ready = () => settings.notify?.enabled === true && TOPIC_RE.test(topic());

// kind: tickets | partners | applications | bot | battery | automod | shop
async function notify(kind, title, message, { tags = [], priority = 3, force = false } = {}) {
  if (!force && (!ready() || settings.notify?.[kind] === false)) return false;
  if (!TOPIC_RE.test(topic())) return false;
  const key = `${kind}|${title}|${message}`;
  if (!force && Date.now() - (lastSent.get(key) ?? 0) < 30000) return false;
  lastSent.set(key, Date.now());
  try {
    const response = await fetch(`${server()}/${topic()}`, {
      method: 'POST',
      headers: {
        // A fejlécben csak ASCII mehet, ezért a címet RFC 2047 szerint kódoljuk.
        Title: `=?UTF-8?B?${Buffer.from(String(title).slice(0, 200)).toString('base64')}?=`,
        Tags: tags.join(','),
        Priority: String(priority),
      },
      body: String(message).slice(0, 3000),
      signal: AbortSignal.timeout(8000),
    });
    return response.ok;
  } catch (error) {
    console.warn('Nem sikerült a push értesítés:', error.message);
    return false;
  }
}

module.exports = { notify, TOPIC_RE };
