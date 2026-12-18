// Változásnapló a vezérlőpulthoz: ki (melyik eszköz), mikor, mit állított át. Egy gombbal visszacsinálható.
const { readJson, writeJson } = require('../store');

const FILE = 'settings-history';
const MAX = 300;

const load = () => readJson(FILE, { counter: 0, list: [] });

// Az eszköz rövid neve a böngésző azonosítójából, és hogy honnan jött (helyi, Wi-Fi, Tailscale, internet).
function who(req, ip) {
  const ua = String(req.headers['user-agent'] ?? '');
  let device = 'Böngésző';
  if (/iPhone/i.test(ua)) device = 'iPhone';
  else if (/iPad/i.test(ua)) device = 'iPad';
  else if (/Android/i.test(ua)) device = /Mobile/i.test(ua) ? 'Android telefon' : 'Android tablet';
  else if (/Windows/i.test(ua)) device = 'Windows gép';
  else if (/Macintosh|Mac OS/i.test(ua)) device = 'Mac';
  else if (/Linux/i.test(ua)) device = 'Linux gép';
  const clean = String(ip).replace(/^::ffff:/, '');
  let via = 'local';
  if (req.headers['cf-connecting-ip']) via = 'internet';
  else if (/^100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\./.test(clean)) via = 'tailscale';
  else if (!/^(::1|127\.)/.test(clean)) via = 'wifi';
  return { device, via };
}

// changes: [{ path, from, to }] — kind: settings | module | undo
function record(by, kind, changes) {
  if (!changes.length) return null;
  const data = load();
  data.counter += 1;
  const entry = { id: data.counter, time: Date.now(), by, kind, changes };
  data.list.push(entry);
  if (data.list.length > MAX) data.list = data.list.slice(-MAX);
  writeJson(FILE, data);
  return entry;
}

function find(id) {
  return load().list.find((item) => item.id === id) ?? null;
}

function markUndone(id, undoId) {
  const data = load();
  const item = data.list.find((entry) => entry.id === id);
  if (item) item.undoneBy = undoId;
  writeJson(FILE, data);
}

const list = (limit = 100) => load().list.slice(-limit).reverse();

module.exports = { find, list, markUndone, record, who };
