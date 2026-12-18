// Akkumulátor- és netfigyelő: a bot telefonon fut, ezért figyeli a töltöttséget és a kapcsolatot.
// Az akkumulátorhoz Termuxban: pkg install termux-api, és telepítsd a Termux:API appot is (F-Droid / Play Áruház).
const fs = require('node:fs');
const os = require('node:os');
const { execFile } = require('node:child_process');
const { Events } = require('discord.js');
const settings = require('../../settings');
const config = require('../config');
const { notify } = require('../notify');
const { lanAddresses, tailscaleAddresses } = require('../lanAddress');

const CHECK_MS = 5 * 60000;
let battery = { known: false, checkedAt: 0 };
let alerted = false;
const net = { disconnects: [], lastDisconnect: null, online: false };

function runJson(command, timeout = 8000) {
  return new Promise((resolve) => {
    execFile(command, [], { timeout }, (error, stdout) => {
      if (error) return resolve(null);
      try { resolve(JSON.parse(stdout)); } catch { resolve(null); }
    });
  });
}

function readSys() {
  for (const dir of ['/sys/class/power_supply/battery', '/sys/class/power_supply/BAT0', '/sys/class/power_supply/BAT1']) {
    try {
      const percentage = Number(fs.readFileSync(`${dir}/capacity`, 'utf8').trim());
      const status = fs.readFileSync(`${dir}/status`, 'utf8').trim().toUpperCase();
      if (Number.isFinite(percentage)) return { percentage, status };
    } catch { /* nincs ilyen */ }
  }
  return null;
}

async function readBattery() {
  const data = await runJson('termux-battery-status') ?? readSys();
  if (!data || !Number.isFinite(Number(data.percentage))) {
    battery = { known: false, checkedAt: Date.now(), hint: 'termux-api' };
    return battery;
  }
  const status = String(data.status ?? '').toUpperCase();
  battery = {
    known: true,
    checkedAt: Date.now(),
    percent: Math.round(Number(data.percentage)),
    charging: status === 'CHARGING' || status === 'FULL',
    full: status === 'FULL',
    temperature: Number.isFinite(Number(data.temperature)) ? Math.round(Number(data.temperature)) : null,
  };
  return battery;
}

const warnAt = () => Math.min(90, Math.max(1, Number(settings.battery?.warnAt) || 15));

async function check(client) {
  const b = await readBattery();
  if (!b.known) return;
  if (b.charging || b.percent > warnAt() + 5) alerted = false;
  if (!b.charging && b.percent <= warnAt() && !alerted && settings.battery?.alert !== false) {
    alerted = true;
    const text = `🪫 A bot telefonja ${b.percent}%-on van, és nem tölt. Dugd be, különben a bot leáll!\n🪫 The bot phone is at ${b.percent}% and not charging. Plug it in or the bot will stop!`;
    await notify('battery', '🪫 Lemerülőben a bot telefonja', text, { tags: ['battery'], priority: 5 });
    const guild = await client.guilds.fetch(config.guildId).catch(() => null);
    if (guild) await client.users.send(guild.ownerId, text).catch(() => {});
  }
}

function networkInfo() {
  const lan = lanAddresses();
  const ifaces = os.networkInterfaces();
  const names = Object.keys(ifaces);
  const wifi = lan.find((item) => /^(wlan|wl|en|eth)/i.test(item.name ?? ''));
  const mobile = names.some((name) => /^(rmnet|ccmni|pdp)/i.test(name) && ifaces[name].some((a) => !a.internal && a.family === 'IPv4'));
  const day = Date.now() - 86400000;
  net.disconnects = net.disconnects.filter((time) => time > day);
  return {
    type: wifi ? 'wifi' : (mobile ? 'mobile' : (lan.length ? 'wifi' : 'unknown')),
    address: lan[0]?.address ?? null,
    tailscale: tailscaleAddresses().length > 0,
    disconnects24h: net.disconnects.length,
    lastDisconnect: net.lastDisconnect,
  };
}

function status(client) {
  if (Date.now() - battery.checkedAt > CHECK_MS) readBattery().catch(() => {});
  return {
    battery: { ...battery, warnAt: warnAt() },
    network: { ...networkInfo(), ping: Math.round(client?.ws?.ping ?? -1), online: client?.isReady?.() ?? false },
  };
}

function start(client) {
  const run = () => check(client).catch((error) => console.error('Akkumulátor figyelő:', error.message));
  run();
  setInterval(run, CHECK_MS).unref?.();
}

module.exports = {
  events: {
    [Events.ClientReady]: start,
    [Events.ShardDisconnect]: () => { net.disconnects.push(Date.now()); net.lastDisconnect = Date.now(); },
  },
  status,
  readBattery,
};
