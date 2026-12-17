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

// Szintlépés kép: ugyanaz a neon stílus, mint az üdvözlésnél.
function levelUpImage(displayName, floorHu, floorEn) {
  return drawBanner('SZINTLÉPÉS · LEVEL UP', cleanName(displayName), `${floorHu} · ${floorEn}`.toLocaleUpperCase('hu-HU'));
}

// Születésnapi kép.
function birthdayImage(displayName) {
  return drawBanner('BOLDOG SZÜLETÉSNAPOT · HAPPY BIRTHDAY', cleanName(displayName), 'MA TE VAGY A SZTÁR · TODAY IS YOUR DAY');
}

// Rang kártya: avatar, név, emelet, szint, XP csík, helyezés.
async function rankCard({ displayName, avatarUrl, floor, level, xp, need, rank, messages, voiceMinutes }) {
  if (!canvasLib) return null;
  const canvas = canvasLib.createCanvas(W, H);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0b0b14';
  ctx.fillRect(0, 0, W, H);
  glow(ctx, W * 0.15, H * 0.4, 420, 'rgba(124,58,237,0.9)');
  glow(ctx, W * 0.9, H * 0.8, 420, 'rgba(6,182,212,0.75)');
  glow(ctx, W * 0.6, 0, 300, 'rgba(219,39,119,0.6)');
  for (let x = 0; x <= W; x += 40) { ctx.fillStyle = 'rgba(255,255,255,0.04)'; ctx.fillRect(x, 0, 1, H); }
  for (let y = 0; y <= H; y += 40) { ctx.fillStyle = 'rgba(255,255,255,0.04)'; ctx.fillRect(0, y, W, 1); }

  // Avatar neon körrel
  const cx = 150, cy = 160, r = 92;
  ctx.save();
  ctx.shadowColor = 'rgba(168,85,247,0.9)';
  ctx.shadowBlur = 26;
  ctx.lineWidth = 6;
  const ring = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  ring.addColorStop(0, '#a855f7');
  ring.addColorStop(1, '#22d3ee');
  ctx.strokeStyle = ring;
  ctx.beginPath(); ctx.arc(cx, cy, r + 6, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  let avatar = null;
  if (avatarUrl) avatar = await canvasLib.loadImage(avatarUrl).catch(() => null);
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
  if (avatar) ctx.drawImage(avatar, cx - r, cy - r, r * 2, r * 2);
  else { ctx.fillStyle = '#2e2a48'; ctx.fillRect(cx - r, cy - r, r * 2, r * 2); }
  ctx.restore();

  const left = 290;
  ctx.textAlign = 'left';
  ctx.font = '20px "Welcome Bold"';
  ctx.fillStyle = '#c4b5fd';
  ctx.letterSpacing = '5px';
  ctx.fillText(String(floor).toLocaleUpperCase('hu-HU'), left, 92);
  ctx.letterSpacing = '1px';
  let size = 56;
  const name = cleanName(displayName);
  ctx.font = `${size}px "Welcome Bold"`;
  while (ctx.measureText(name).width > 420 && size > 28) { size -= 2; ctx.font = `${size}px "Welcome Bold"`; }
  ctx.shadowColor = 'rgba(168,85,247,0.9)';
  ctx.shadowBlur = 18;
  ctx.fillStyle = '#ffffff';
  ctx.fillText(name, left, 152);
  ctx.shadowBlur = 0;

  // Szint és helyezés jobb oldalt
  ctx.textAlign = 'right';
  ctx.font = '18px "Welcome Bold"';
  ctx.fillStyle = '#a1a1b5';
  ctx.letterSpacing = '4px';
  ctx.fillText('SZINT · LEVEL', W - 50, 74);
  ctx.fillText(`#${rank} HELY · RANK`, W - 50, 152);
  ctx.letterSpacing = '0px';
  ctx.font = '52px "Welcome Bold"';
  const lv = ctx.createLinearGradient(W - 200, 0, W - 50, 0);
  lv.addColorStop(0, '#e9d5ff'); lv.addColorStop(1, '#67e8f9');
  ctx.fillStyle = lv;
  ctx.fillText(String(level), W - 50, 124);

  // XP csík
  const barX = left, barY = 196, barW = W - left - 50, barH = 26;
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.beginPath(); ctx.roundRect(barX, barY, barW, barH, 13); ctx.fill();
  const part = Math.max(0.02, Math.min(1, need ? xp / need : 1));
  const fill = ctx.createLinearGradient(barX, 0, barX + barW, 0);
  fill.addColorStop(0, '#a855f7'); fill.addColorStop(1, '#22d3ee');
  ctx.save();
  ctx.shadowColor = 'rgba(34,211,238,0.8)';
  ctx.shadowBlur = 14;
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.roundRect(barX, barY, barW * part, barH, 13); ctx.fill();
  ctx.restore();

  ctx.font = '18px "Welcome Bold"';
  ctx.fillStyle = '#e9d5ff';
  ctx.textAlign = 'left';
  ctx.fillText(`${huNumber(xp)} / ${huNumber(need)} XP`, barX, barY + 56);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#a1a1b5';
  ctx.fillText(`${huNumber(messages)} ÜZENET · ${huNumber(Math.round(voiceMinutes / 60))} ÓRA VC`, barX + barW, barY + 56);
  return canvas.encode('png');
}

module.exports = { welcomeImage, roomBanner, canDraw, levelUpImage, birthdayImage, rankCard, huNumber, enOrdinal };
