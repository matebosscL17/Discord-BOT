// A telefon (vagy gép) címe a helyi hálózaton, pl. 192.168.1.20.
// Ezen a címen nyitható meg a vezérlőpult egy másik eszközről, ami ugyanazon a Wi-Fi-n van.
// Androidon (Termux) a Node néha nem kap engedélyt a hálózati kártyák listázására, ezért van tartalék módszer is.
const os = require('node:os');
const { execFileSync } = require('node:child_process');

const PRIVATE = /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/;
let cached = null;
let cachedAt = 0;

function fromNode() {
  const list = [];
  for (const [name, items] of Object.entries(os.networkInterfaces())) {
    for (const item of items ?? []) {
      if ((item.family === 'IPv4' || item.family === 4) && !item.internal) list.push({ name, address: item.address });
    }
  }
  return list;
}

function fromCommand(command, args, pattern) {
  const text = execFileSync(command, args, { encoding: 'utf8', timeout: 3000, stdio: ['ignore', 'pipe', 'ignore'] });
  return [...text.matchAll(pattern)].map((match) => ({ name: match[1] ?? '', address: match[2] }));
}

function lanAddresses() {
  if (cached && Date.now() - cachedAt < 60000) return cached;
  const tries = [
    fromNode,
    () => fromCommand('ip', ['-4', '-o', 'addr', 'show'], /^\d+:\s+(\S+)\s+inet\s+(\d+\.\d+\.\d+\.\d+)/gm),
    () => fromCommand('ifconfig', [], /^(\S+?):?\s.*?\n(?:.*\n)*?\s+inet (?:addr:)?(\d+\.\d+\.\d+\.\d+)/gm),
  ];
  let found = [];
  for (const attempt of tries) {
    try {
      // A mobilnet (rmnet, ccmni) és a VPN (tun) címei nem a Wi-Fi-hez tartoznak.
      found = attempt().filter((item) => PRIVATE.test(item.address) && !/^(rmnet|ccmni|pdp|tun|dummy)/.test(item.name));
    } catch {
      found = [];
    }
    if (found.length) break;
  }
  // Wi-Fi (wlan) előre, a mobilnet/VPN hátra.
  found.sort((a, b) => Number(/^(wlan|wl|en|eth|ap)/.test(b.name)) - Number(/^(wlan|wl|en|eth|ap)/.test(a.name)));
  cached = [...new Map(found.map((item) => [item.address, item])).values()];
  cachedAt = Date.now();
  return cached;
}

module.exports = { lanAddresses };
