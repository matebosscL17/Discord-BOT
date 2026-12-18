// Elérés bárhonnan: ingyenes Cloudflare alagút (cloudflared) a vezérlőpulthoz.
// Így akkor is megnyílik, ha a telefon mobilneten van, vagy te egy másik hálózaton vagy.
// Telepítés Termuxban: pkg install cloudflared
// A cím (https://valami.trycloudflare.com) minden indításkor új; a bot kiírja a vezérlőpulton,
// a /vezerlopult parancsnál, és elküldi privátban a szerver tulajdonosának.
const { spawn, execFileSync } = require('node:child_process');

let child = null;
let url = null;
let status = 'off'; // off | missing | starting | on | error
let lastError = '';
let onUrl = null;
let restarts = 0;
let stopping = false;

function installed() {
  try {
    execFileSync('cloudflared', ['--version'], { stdio: 'ignore', timeout: 5000 });
    return true;
  } catch {
    return false;
  }
}

function start(port, callback) {
  onUrl = callback;
  if (child) return;
  if (!installed()) {
    status = 'missing';
    console.log('Elérés bárhonnan: a cloudflared nincs telepítve. Termuxban: pkg install cloudflared');
    return;
  }
  status = 'starting';
  stopping = false;
  child = spawn('cloudflared', ['tunnel', '--no-autoupdate', '--url', `http://127.0.0.1:${port}`], { stdio: ['ignore', 'pipe', 'pipe'] });
  const read = (chunk) => {
    const text = chunk.toString();
    const match = text.match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/i);
    if (match && match[0] !== url) {
      url = match[0];
      status = 'on';
      restarts = 0;
      console.log(`Vezérlőpult bárhonnan (interneten): ${url}`);
      onUrl?.(url);
    }
    if (/error|failed/i.test(text) && !url) lastError = text.trim().split('\n').pop().slice(0, 200);
  };
  child.stdout.on('data', read);
  child.stderr.on('data', read);
  child.on('error', (error) => { lastError = error.message; });
  child.on('exit', () => {
    child = null;
    url = null;
    if (stopping) { status = 'off'; return; }
    status = 'error';
    // Ha leáll (pl. elment a net), egyre hosszabb szünet után újraindul.
    restarts += 1;
    const wait = Math.min(300000, 5000 * 2 ** Math.min(restarts, 6));
    setTimeout(() => start(port, onUrl), wait).unref?.();
  });
}

function stop() {
  stopping = true;
  child?.kill();
}

process.once('exit', () => child?.kill());

module.exports = { start, stop, info: () => ({ status, url, error: lastError }), installed };
