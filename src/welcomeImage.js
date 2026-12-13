// Üdvözlő kép: lila-türkiz neon háttér, a tag neve és hányadik tag (magyarul és angolul).
// Ha a @napi-rs/canvas csomag nincs telepítve, a bot kép nélkül üdvözöl, nem áll le.
const path = require('node:path');

let canvasLib = null;
try {
  canvasLib = require('@napi-rs/canvas');
  canvasLib.GlobalFonts.registerFromPath(path.join(__dirname, '..', 'assets', 'fonts', 'Poppins-Bold.ttf'), 'Welcome Bold');
} catch (error) {
  console.warn('Üdvözlő kép kikapcsolva: futtasd az "npm install" parancsot (@napi-rs/canvas hiányzik).');
}

const W = 960;
const H = 320;

// 1247 -> "1 247"
const huNumber = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
// 1247 -> "1,247th"
function enOrdinal(n) {
  const suffix = n % 100 >= 11 && n % 100 <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[n % 10] ?? 'th');
  return n.toLocaleString('en-US') + suffix;
}

// Csak a betűtípusban meglévő karakterek maradnak (pl. emoji nem).
function cleanName(name) {
  const cleaned = String(name ?? '').replace(/[^\p{L}\p{N} ._\-!?'&]/gu, '').trim();
  return (cleaned || 'TAG').toLocaleUpperCase('hu-HU');
}

function glow(ctx, x, y, radius, color) {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);
}

function spaced(ctx, text, y, spacing) {
  ctx.letterSpacing = `${spacing}px`;
  ctx.fillText(text, W / 2 + spacing / 2, y);
  ctx.letterSpacing = '0px';
}

async function drawBanner(top, bigText, bottom) {
  if (!canvasLib) return null;
  const canvas = canvasLib.createCanvas(W, H);
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#0b0b14';
  ctx.fillRect(0, 0, W, H);
  glow(ctx, W * 0.2, H * 0.3, 430, 'rgba(124,58,237,0.95)');
  glow(ctx, W * 0.85, H * 0.7, 430, 'rgba(6,182,212,0.85)');
  glow(ctx, W * 0.6, H * 0.1, 330, 'rgba(219,39,119,0.75)');

  // Rács, ami lefelé erősödik
  for (let x = 0; x <= W; x += 40) {
    const fade = ctx.createLinearGradient(0, 0, 0, H);
    fade.addColorStop(0, 'rgba(255,255,255,0)');
    fade.addColorStop(1, 'rgba(255,255,255,0.07)');
    ctx.fillStyle = fade;
    ctx.fillRect(x, 0, 1, H);
  }
  for (let y = 0; y <= H; y += 40) {
    ctx.fillStyle = `rgba(255,255,255,${0.07 * (y / H)})`;
    ctx.fillRect(0, y, W, 1);
  }

  // Csillagok
  ctx.fillStyle = '#fff';
  ctx.shadowColor = '#fff';
  ctx.shadowBlur = 6;
  for (let i = 0; i < 45; i += 1) {
    ctx.globalAlpha = 0.3 + Math.random() * 0.7;
    ctx.beginPath();
    ctx.arc(Math.random() * W, Math.random() * H, Math.random() < 0.8 ? 1.2 : 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
  ctx.textAlign = 'center';

  ctx.font = '26px "Welcome Bold"';
  ctx.fillStyle = '#c4b5fd';
  spaced(ctx, top, 108, 7);

  // Név: hosszú névnél kisebb betű, hogy kiférjen
  const name = bigText;
  let size = 86;
  ctx.letterSpacing = '3px';
  ctx.font = `${size}px "Welcome Bold"`;
  while (ctx.measureText(name).width > 860 && size > 34) {
    size -= 2;
    ctx.font = `${size}px "Welcome Bold"`;
  }
  const width = ctx.measureText(name).width;
  const shine = ctx.createLinearGradient(W / 2 - width / 2, 0, W / 2 + width / 2, 0);
  shine.addColorStop(0, '#ffffff');
  shine.addColorStop(0.55, '#e9d5ff');
  shine.addColorStop(1, '#67e8f9');
  ctx.shadowColor = 'rgba(168,85,247,0.9)';
  ctx.shadowBlur = 22;
  ctx.fillStyle = shine;
  ctx.fillText(name, W / 2 + 1.5, 192 + (86 - size) * 0.3);
  ctx.shadowBlur = 0;
  ctx.letterSpacing = '0px';

  ctx.font = '21px "Welcome Bold"';
  ctx.fillStyle = '#c4b5fd';
  spaced(ctx, bottom, 238, 6);

  return canvas.encode('png');
}

// Üdvözlő kép: a tag neve és hányadik tag.
function welcomeImage(displayName, memberCount) {
  return drawBanner('ÜDVÖZÖLLEK · WELCOME', cleanName(displayName),
    `#${huNumber(memberCount)}. TAG · ${enOrdinal(memberCount).toUpperCase()} MEMBER`);
}

// Ideiglenes szoba kezelőpanel képe (mindig ugyanaz, ezért egyszer készül el).
let roomBannerCache = null;
function roomBanner() {
  roomBannerCache ??= drawBanner('IDEIGLENES VC · TEMPORARY VOICE', 'SAJÁT SZOBA', 'YOUR OWN ROOM').catch(() => null);
  return roomBannerCache;
}

const canDraw = () => Boolean(canvasLib);

module.exports = { welcomeImage, roomBanner, canDraw, huNumber, enOrdinal };
