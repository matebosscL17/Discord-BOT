// Automatikus frissítés: a bot időnként megnézi a GitHubot, és ha van új verzió, letölti és újraindul.
// Ugyanazt csinálja, mint az "npm run update", csak magától. Kikapcsolható a vezérlőpulton (Általános oldal).
const path = require('node:path');
const fs = require('node:fs');
const { execFile } = require('node:child_process');
const { Events } = require('discord.js');
const settings = require('../../settings');
const config = require('../config');
const { notify } = require('../notify');
const { sendLog } = require('../utils');

const ROOT = path.join(__dirname, '..', '..');
const state = { lastCheck: null, behind: 0, remoteVersion: null, commits: [], status: 'idle', error: null, updatedAt: null };
let timer = null;
let running = false;

const cfg = () => settings.autoUpdate ?? {};
const localVersion = () => {
  try { return JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8')).version; } catch { return '?'; }
};

function run(command, args, timeout = 120000) {
  return new Promise((resolve, reject) => {
    execFile(command, args, { cwd: ROOT, timeout, maxBuffer: 4 * 1024 * 1024 }, (error, stdout, stderr) => {
      if (error) {
        error.message = `${command} ${args.join(' ')}: ${(stderr || error.message).toString().trim().split('\n').slice(-3).join(' ')}`;
        reject(error);
      } else resolve(String(stdout).trim());
    });
  });
}

const isGitRepo = () => fs.existsSync(path.join(ROOT, '.git'));

// Megnézi, van-e új verzió a GitHubon. Nem változtat semmit.
async function check() {
  if (!isGitRepo()) {
    Object.assign(state, { status: 'nogit', lastCheck: Date.now() });
    return state;
  }
  await run('git', ['fetch', '--quiet', 'origin']);
  const behind = Number(await run('git', ['rev-list', '--count', 'HEAD..@{u}'])) || 0;
  let remoteVersion = null;
  let commits = [];
  if (behind) {
    try { remoteVersion = JSON.parse(await run('git', ['show', '@{u}:package.json'])).version; } catch { /* mindegy */ }
    commits = (await run('git', ['log', '--format=%s', '-n', '10', 'HEAD..@{u}'])).split('\n').filter(Boolean);
  }
  Object.assign(state, { lastCheck: Date.now(), behind, remoteVersion, commits, status: behind ? 'available' : 'uptodate', error: null });
  return state;
}

async function tellOwner(client, text) {
  await notify('bot', '🔄 Penthouse bot frissítés', text, { tags: ['arrows_counterclockwise'] });
  const guild = await client.guilds.fetch(config.guildId).catch(() => null);
  if (guild) await sendLog(guild, { title: '🔄 Automatikus frissítés', description: text }).catch(() => {});
}

// Letölti az új verziót, ha kell telepít, és újraindul (PM2 alatt magától visszajön).
async function apply(client, { reason = 'auto' } = {}) {
  if (running) return { ok: false, error: 'busy' };
  running = true;
  try {
    await check();
    if (state.status !== 'available') return { ok: true, updated: false };
    // Ha valaki kézzel átírt egy fájlt a bot mappájában, nem írjuk felül.
    const dirty = (await run('git', ['status', '--porcelain', '--untracked-files=no'])).trim();
    if (dirty) {
      Object.assign(state, { status: 'blocked', error: 'local-changes' });
      await tellOwner(client, `Van új verzió (${state.remoteVersion}), de a bot mappájában kézzel módosított fájlok vannak, ezért nem frissítettem.\nFájlok: ${dirty.split('\n').slice(0, 5).join(', ')}`);
      return { ok: false, error: 'local-changes' };
    }
    const from = localVersion();
    const before = await run('git', ['rev-parse', 'HEAD']);
    state.status = 'updating';
    await run('git', ['pull', '--ff-only', '--quiet']);
    // Csak akkor telepít, ha a csomagok listája változott (ez a lassú rész).
    const changed = await run('git', ['diff', '--name-only', before, 'HEAD']);
    if (/^package\.json$/m.test(changed)) await run('npm', ['install', '--omit=dev', '--no-audit', '--no-fund'], 600000);
    const to = localVersion();
    Object.assign(state, { updatedAt: Date.now(), status: 'updated', behind: 0 });
    const underPm2 = process.env.pm_id !== undefined || process.env.PM2_HOME !== undefined;
    await tellOwner(client, `Frissítve: ${from} → ${to}${reason === 'manual' ? ' (kézzel indítva)' : ''}.\n${state.commits.slice(0, 5).map((c) => `• ${c}`).join('\n')}\n${underPm2 ? 'A bot most újraindul.' : 'Indítsd újra a botot, hogy életbe lépjen.'}`);
    console.log(`Automatikus frissítés: ${from} → ${to}.`);
    if (underPm2) setTimeout(() => process.exit(0), 3000).unref?.();
    return { ok: true, updated: true, from, to, restarting: underPm2 };
  } catch (error) {
    Object.assign(state, { status: 'error', error: error.message.slice(0, 300) });
    console.error('Automatikus frissítés hiba:', error.message);
    return { ok: false, error: error.message.slice(0, 300) };
  } finally {
    running = false;
  }
}

async function tick(client) {
  if (cfg().enabled === false) return;
  try {
    await check();
    if (state.status !== 'available') return;
    if (cfg().mode === 'notify') {
      if (state.notifiedFor !== state.remoteVersion) {
        state.notifiedFor = state.remoteVersion;
        await tellOwner(client, `Új verzió érhető el: ${localVersion()} → ${state.remoteVersion}. Frissítés: vezérlőpult → Általános → Frissítés most, vagy npm run update.`);
      }
      return;
    }
    await apply(client);
  } catch (error) {
    Object.assign(state, { status: 'error', error: error.message.slice(0, 300), lastCheck: Date.now() });
  }
}

function start(client) {
  clearInterval(timer);
  const hours = Math.min(48, Math.max(1, Number(cfg().hours) || 6));
  // Indulás után 3 perccel először, utána X óránként.
  setTimeout(() => tick(client), 3 * 60000).unref?.();
  timer = setInterval(() => tick(client), hours * 3600000);
  timer.unref?.();
}

const status = () => ({ ...state, version: localVersion(), enabled: cfg().enabled !== false, mode: cfg().mode ?? 'auto', hours: Number(cfg().hours) || 6, git: isGitRepo() });

module.exports = {
  events: { [Events.ClientReady]: start },
  check,
  apply,
  status,
};
