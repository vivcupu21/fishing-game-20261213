// Lantern Tide screens: everything the player reads — the HUD with the
// day's worth, spot tabs, the bait tin, the tension fight bar, the catch
// card, the catch log, the market shop and the end-of-day summary.
// Buttons register their rectangles here; main.js routes clicks to them.

import { SPOTS, SPECIES, RARITY, BAITS, GEAR, FEATS } from './catalog.js';
import { W, H, WATER_Y, rr, txt, drawFish } from './paint.js';
import { G, creelValue, dayWorth, safeTension, clockText } from './engine.js';
import { isMuted } from './sound.js';

export const clickables = [];
export let logOpen = false;
export function setLogOpen(v) { logOpen = v; }

const INK = '#f6f0e6';
const DIM = '#c9d4e2';
const PANEL = 'rgba(16,24,43,0.88)';
const GOLD = '#ffd166';

function panel(ctx, x, y, w, h, r = 16) {
  ctx.fillStyle = PANEL;
  rr(ctx, x, y, w, h, r);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,209,102,0.45)';
  ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, r);
  ctx.stroke();
}

function button(ctx, x, y, w, h, label, action, opts = {}) {
  const hover = opts.active;
  ctx.fillStyle = hover ? '#f2c14e' : 'rgba(38,52,80,0.92)';
  rr(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = hover ? '#fff3c4' : 'rgba(255,209,102,0.5)';
  ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, 10);
  ctx.stroke();
  txt(ctx, label, x + w / 2, y + h / 2 + 1, opts.size ?? 19, hover ? '#26303f' : INK, 'center');
  if (action) clickables.push({ x, y, w, h, action });
}

function coinDot(ctx, x, y, r = 10) {
  ctx.fillStyle = GOLD;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c99327';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(x, y, r - 3.4, 0, Math.PI * 2); ctx.stroke();
  txt(ctx, 'c', x, y + 1, r * 1.15, '#8a5f14', 'center');
}

function drawHud(ctx) {
  ctx.fillStyle = 'rgba(13,20,38,0.9)';
  ctx.fillRect(0, 0, W, 60);
  ctx.fillStyle = 'rgba(255,209,102,0.65)';
  ctx.fillRect(0, 60, W, 2.5);
  txt(ctx, '🏮 Lantern Tide', 22, 31, 30, GOLD);
  txt(ctx, `${clockText()}  ·  ${G.weather.name}`, 330, 31, 21, DIM);
  coinDot(ctx, 612, 30, 11);
  txt(ctx, `${G.coins}`, 632, 31, 24, INK);
  txt(ctx, `Creel ${creelValue()}c`, 716, 31, 21, DIM);
  txt(ctx, `Caught ${G.stats.caught}`, 852, 31, 21, DIM);
  txt(ctx, `Day worth ${dayWorth()}c`, 1256, 31, 24, GOLD, 'right');
}

function drawSpotTabs(ctx, actions) {
  SPOTS.forEach((spot, i) => {
    button(ctx, 18 + i * 196, 74, 184, 42, `${spot.key}  ${spot.name}`,
      () => actions.spot(i), { active: G.spot === i, size: 18 });
  });
}

function drawFeats(ctx) {
  const x = W - 292, y = 74, w = 274, h = 118;
  panel(ctx, x, y, w, h, 14);
  txt(ctx, "Today's feats", x + 16, y + 22, 19, GOLD);
  const progress = [
    `${Math.min(G.stats.caught, FEATS[0].goal)}/${FEATS[0].goal}`,
    G.log.some((c) => c.rarity >= 2) ? 'done' : '0/1',
    `${Math.min(dayWorth(), FEATS[2].goal)}/${FEATS[2].goal}c`,
  ];
  FEATS.forEach((feat, i) => {
    const fy = y + 50 + i * 24;
    txt(ctx, G.featsDone[i] ? '✓' : '○', x + 18, fy, 18, G.featsDone[i] ? '#7fd08a' : DIM);
    txt(ctx, feat.name, x + 42, fy, 17.5, G.featsDone[i] ? '#7fd08a' : INK);
    txt(ctx, G.featsDone[i] ? `+${feat.reward}c` : progress[i], x + w - 14, fy, 17, DIM, 'right');
  });
}

function drawBottomBar(ctx, actions) {
  ctx.fillStyle = 'rgba(13,20,38,0.9)';
  ctx.fillRect(0, H - 64, W, 64);
  ctx.fillStyle = 'rgba(255,209,102,0.65)';
  ctx.fillRect(0, H - 66.5, W, 2.5);
  txt(ctx, 'Bait (Q/E):', 20, H - 32, 18, DIM);
  BAITS.forEach((bait, i) => {
    const count = G.baitCounts[i] === Infinity ? '∞' : G.baitCounts[i];
    const x = 128 + i * 168;
    button(ctx, x, H - 54, 156, 42, `${bait.name}  ×${count}`,
      () => actions.bait(i), { active: G.baitIdx === i, size: 16.5 });
    ctx.fillStyle = bait.color;
    ctx.beginPath(); ctx.arc(x + 16, H - 33, 6.5, 0, Math.PI * 2); ctx.fill();
  });
  button(ctx, 826, H - 54, 128, 42, '🛒 Shop (B)', () => actions.shop(), { size: 17 });
  button(ctx, 966, H - 54, 128, 42, '📖 Log (L)', () => actions.log(), { active: logOpen, size: 17 });
  button(ctx, 1106, H - 54, 150, 42, isMuted() ? '🔇 Sound (M)' : '🔊 Sound (M)',
    () => actions.mute(), { size: 17 });
}

function drawHint(ctx) {
  const hints = {
    ready: G.charging ? 'Release to cast — farther water hides rarer fish'
      : 'Hold SPACE / mouse to charge · release to cast · 1/2/3 change shore',
    flying: 'Away it goes…',
    waiting: 'Watch the bobber… strike when the ! flashes',
    bite: 'STRIKE! Press SPACE or click!',
    fight: 'Hold to reel · ease off in the red · never let the line go slack',
    caught: 'Click or press SPACE to fish on',
  };
  const s = hints[G.phase];
  if (!s) return;
  ctx.font = 'bold 20px Georgia, serif';
  const w = ctx.measureText(s).width + 44;
  ctx.fillStyle = 'rgba(13,20,38,0.78)';
  rr(ctx, (W - w) / 2, H - 112, w, 38, 19);
  ctx.fill();
  txt(ctx, s, W / 2, H - 92, 20, G.phase === 'bite' ? GOLD : INK, 'center');
}

function drawPower(ctx) {
  if (!G.charging) return;
  const x = 440, y = 128, w = 400, h = 30;
  panel(ctx, x - 14, y - 40, w + 28, 92, 14);
  txt(ctx, 'CAST POWER', W / 2, y - 18, 19, GOLD, 'center');
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  rr(ctx, x, y, w, h, 9); ctx.fill();
  const grad = ctx.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#7fd08a');
  grad.addColorStop(0.62, '#ffd166');
  grad.addColorStop(1, '#ff7d6b');
  ctx.fillStyle = grad;
  rr(ctx, x, y, Math.max(14, (w * G.power) / 100), h, 9);
  ctx.fill();
  txt(ctx, `${Math.round(G.power)}%`, W / 2, y + h / 2 + 1, 19, '#26303f', 'center');
}

function drawBiteMark(ctx) {
  if (G.phase !== 'bite') return;
  const bounce = Math.abs(Math.sin(G.t * 14)) * 12;
  ctx.fillStyle = '#e2543e';
  ctx.beginPath();
  ctx.arc(G.bobberX, WATER_Y - 74 - bounce, 27, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.arc(G.bobberX, WATER_Y - 74 - bounce, 27, 0, Math.PI * 2);
  ctx.stroke();
  txt(ctx, '!', G.bobberX, WATER_Y - 72 - bounce, 38, '#ffffff', 'center');
}

function drawFightBar(ctx) {
  if (G.phase !== 'fight' || !G.hooked) return;
  const x = 340, y = 118, w = 600, h = 118;
  panel(ctx, x, y, w, h, 16);
  txt(ctx, '🎣 FIGHT — bring it to the dock', x + 22, y + 26, 21, GOLD);
  const distFrac = Math.max(0, Math.min(1, 1 - G.hooked.dist / 80));
  txt(ctx, `${Math.max(0, G.hooked.dist).toFixed(0)} m out`, x + w - 22, y + 26, 19, DIM, 'right');
  // distance progress
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  rr(ctx, x + 22, y + 42, w - 44, 13, 6); ctx.fill();
  ctx.fillStyle = '#6bb8ff';
  rr(ctx, x + 22, y + 42, Math.max(10, (w - 44) * distFrac), 13, 6); ctx.fill();
  // tension track with the safe band painted in
  const tx = x + 22, ty = y + 68, tw = w - 44, th = 26;
  const safe = safeTension();
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  rr(ctx, tx, ty, tw, th, 8); ctx.fill();
  ctx.fillStyle = 'rgba(127,208,138,0.85)';
  rr(ctx, tx + (tw * 9) / 118, ty, (tw * (safe - 9)) / 118, th, 6); ctx.fill();
  ctx.fillStyle = 'rgba(255,90,80,0.9)';
  rr(ctx, tx + (tw * safe) / 118, ty, (tw * (118 - safe)) / 118, th, 6); ctx.fill();
  const nx = tx + (tw * G.tension) / 118;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(nx, ty - 7);
  ctx.lineTo(nx - 9, ty - 20);
  ctx.lineTo(nx + 9, ty - 20);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(nx - 2.4, ty - 4, 4.8, th + 8);
  txt(ctx, 'slack', tx + 4, ty + th + 15, 15, DIM);
  txt(ctx, 'TENSION', tx + tw / 2, ty + th + 15, 16, INK, 'center');
  txt(ctx, 'snap!', tx + tw - 4, ty + th + 15, 15, '#ff9a8a', 'right');
  if (G.snapMeter > 0.03) {
    ctx.fillStyle = '#ff5a50';
    rr(ctx, tx, ty - 30, tw * Math.min(1, G.snapMeter), 7, 3); ctx.fill();
  }
  if (G.slackMeter > 0.03) {
    ctx.fillStyle = '#ffd166';
    rr(ctx, tx, ty - 30, tw * Math.min(1, G.slackMeter), 7, 3); ctx.fill();
  }
}

function drawCatchCard(ctx, actions) {
  if (G.phase !== 'caught' || !G.lastCatch) return;
  const c = G.lastCatch;
  const sp = SPECIES.find((s) => s.name === c.name) ?? SPECIES[0];
  const x = 340, y = 150, w = 600, h = 330;
  ctx.fillStyle = 'rgba(10,16,30,0.45)';
  ctx.fillRect(0, 0, W, H);
  panel(ctx, x, y, w, h, 20);
  txt(ctx, 'CAUGHT!', W / 2, y + 42, 40, GOLD, 'center');
  drawFish(ctx, W / 2, y + 152, 300, 1, sp, G.t, { flap: 9 });
  txt(ctx, c.name, W / 2, y + 238, 36, INK, 'center');
  txt(ctx, `${RARITY[c.rarity].label}  ·  ${c.kg.toFixed(2)} kg  ·  worth ${c.value} coins`,
    W / 2, y + 276, 22, RARITY[c.rarity].color, 'center');
  txt(ctx, `Catch #${G.stats.caught} today · creel now ${creelValue()}c · day worth ${dayWorth()}c`,
    W / 2, y + 306, 18, DIM, 'center');
  button(ctx, W / 2 - 110, y + h + 18, 220, 48, 'Fish on →', () => actions.continue(), { size: 20 });
}

function drawLog(ctx) {
  if (!logOpen) return;
  const x = W - 392, y = 204, w = 374, h = 400;
  panel(ctx, x, y, w, h, 16);
  txt(ctx, '📖 Catch log', x + 20, y + 30, 24, GOLD);
  txt(ctx, `${G.stats.caught} caught`, x + w - 20, y + 30, 18, DIM, 'right');
  if (!G.log.length) {
    txt(ctx, 'Nothing yet — the water is patient.', x + 20, y + 78, 18, DIM);
  }
  G.log.slice(0, 9).forEach((c, i) => {
    const ly = y + 72 + i * 32;
    ctx.fillStyle = RARITY[c.rarity].color;
    ctx.beginPath(); ctx.arc(x + 24, ly, 6, 0, Math.PI * 2); ctx.fill();
    txt(ctx, c.name, x + 42, ly, 18.5, INK);
    txt(ctx, `${c.kg.toFixed(1)}kg`, x + 238, ly, 17, DIM, 'right');
    txt(ctx, c.sold ? 'sold' : `${c.value}c`, x + w - 18, ly, 18, c.sold ? DIM : GOLD, 'right');
  });
  const fy = y + h - 52;
  ctx.strokeStyle = 'rgba(255,209,102,0.4)';
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(x + 18, fy - 18); ctx.lineTo(x + w - 18, fy - 18); ctx.stroke();
  txt(ctx, `Creel ${creelValue()}c · Coins ${G.coins}c`, x + 20, fy + 8, 19, INK);
  txt(ctx, `Day worth ${dayWorth()}c`, x + w - 18, fy + 8, 20, GOLD, 'right');
}

function drawShop(ctx, actions) {
  if (G.phase !== 'shop') return;
  ctx.fillStyle = 'rgba(10,16,30,0.55)';
  ctx.fillRect(0, 0, W, H);
  const x = 150, y = 84, w = 980, h = 548;
  panel(ctx, x, y, w, h, 20);
  txt(ctx, '🛒 Market Stall', x + 30, y + 40, 34, GOLD);
  coinDot(ctx, x + w - 316, y + 40, 12);
  txt(ctx, `${G.coins} coins`, x + w - 294, y + 41, 24, INK);
  button(ctx, x + w - 118, y + 18, 92, 44, 'Close ✕', () => actions.closeShop(), { size: 18 });

  txt(ctx, 'GEAR — click to upgrade', x + 30, y + 92, 19, DIM);
  GEAR.forEach((gear, i) => {
    const gy = y + 118 + i * 86;
    const level = G.gear[i];
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    rr(ctx, x + 26, gy, 560, 76, 12); ctx.fill();
    txt(ctx, gear.levels[level], x + 44, gy + 24, 22, INK);
    txt(ctx, gear.blurb, x + 44, gy + 52, 16.5, DIM);
    for (let p = 0; p < 3; p++) {
      ctx.fillStyle = p < level ? GOLD : 'rgba(255,255,255,0.22)';
      ctx.beginPath(); ctx.arc(x + 420 + p * 24, gy + 24, 8, 0, Math.PI * 2); ctx.fill();
    }
    if (level >= 3) {
      txt(ctx, 'MAX', x + 566, gy + 50, 19, GOLD, 'right');
    } else {
      button(ctx, x + 452, gy + 34, 118, 36, `↑ ${gear.prices[level + 1]}c`,
        () => actions.buyGear(i), { size: 18, active: G.coins >= gear.prices[level + 1] });
    }
  });

  const rx = x + 622;
  txt(ctx, 'BAIT — click to restock', rx, y + 92, 19, DIM);
  BAITS.slice(1).forEach((bait, j) => {
    const i = j + 1;
    const by = y + 118 + j * 86;
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    rr(ctx, rx, by, 332, 76, 12); ctx.fill();
    ctx.fillStyle = bait.color;
    ctx.beginPath(); ctx.arc(rx + 24, by + 26, 9, 0, Math.PI * 2); ctx.fill();
    txt(ctx, `${bait.name}  ×${G.baitCounts[i]}`, rx + 44, by + 24, 20, INK);
    txt(ctx, bait.blurb, rx + 18, by + 54, 15, DIM);
    button(ctx, rx + 212, by + 12, 106, 36, `+${bait.pack} · ${bait.price}c`,
      () => actions.buyBait(i), { size: 16.5, active: G.coins >= bait.price });
  });

  const sy = y + 118 + 3 * 86 + 6;
  ctx.fillStyle = 'rgba(255,209,102,0.14)';
  rr(ctx, rx, sy, 332, 76, 12); ctx.fill();
  txt(ctx, `Creel: ${G.creel.length} fish · ${creelValue()}c`, rx + 18, sy + 24, 20, INK);
  button(ctx, rx + 18, sy + 40, 296, 30, G.creel.length ? '💰 Sell all fish' : 'Creel is empty',
    () => actions.sell(), { size: 18, active: G.creel.length > 0 });
  txt(ctx, `Day worth so far: ${dayWorth()}c · ${G.stats.caught} caught · best ${G.stats.bestKg.toFixed(1)} kg`,
    x + 30, y + h - 24, 18, DIM);
}

function drawDayEnd(ctx, actions) {
  if (G.phase !== 'dayend') return;
  ctx.fillStyle = 'rgba(10,14,30,0.6)';
  ctx.fillRect(0, 0, W, H);
  const x = 300, y = 108, w = 680, h = 470;
  panel(ctx, x, y, w, h, 20);
  txt(ctx, '🌙 Day’s End', W / 2, y + 48, 40, GOLD, 'center');
  txt(ctx, `The lanterns come on over ${SPOTS[G.spot].name}.`, W / 2, y + 90, 20, DIM, 'center');
  const rows = [
    ['Fish caught', `${G.stats.caught}`],
    ['Best fish', G.stats.bestKg ? `${G.stats.bestKg.toFixed(2)} kg` : '—'],
    ['Escaped / snapped', `${G.stats.escaped} / ${G.stats.snapped}`],
    ['Coins in purse', `${G.coins}c`],
    ['Still in creel', `${creelValue()}c`],
    ['DAY WORTH', `${dayWorth()}c`],
  ];
  rows.forEach(([label, value], i) => {
    const ry = y + 140 + i * 42;
    const last = i === rows.length - 1;
    txt(ctx, label, x + 70, ry, last ? 25 : 21, last ? GOLD : INK);
    txt(ctx, value, x + w - 70, ry, last ? 28 : 21, last ? GOLD : DIM, 'right');
  });
  const best = [...G.log].sort((a, b) => b.value - a.value)[0];
  if (best) {
    txt(ctx, `Pride of the day: ${best.name}, ${best.kg.toFixed(2)} kg, ${best.value}c`,
      W / 2, y + 140 + rows.length * 42 + 8, 19, RARITY[best.rarity].color, 'center');
  }
  button(ctx, W / 2 - 240, y + h - 66, 224, 50, 'Sell & sleep', () => actions.sellSleep(), { size: 19 });
  button(ctx, W / 2 + 16, y + h - 66, 224, 50, 'New day →', () => actions.newDay(), { size: 19, active: true });
}

function drawToast(ctx) {
  if (!G.toast) return;
  const { text, sub } = G.toast;
  ctx.font = 'bold 26px Georgia, serif';
  const w = Math.max(ctx.measureText(text).width, sub ? sub.length * 10.4 : 0) + 64;
  const x = (W - w) / 2, y = 196;
  if (G.phase === 'fight' || G.phase === 'caught' || G.phase === 'shop') return;
  panel(ctx, x, y, w, sub ? 78 : 54, 16);
  txt(ctx, text, W / 2, y + (sub ? 26 : 28), 26, GOLD, 'center');
  if (sub) txt(ctx, sub, W / 2, y + 56, 17.5, DIM, 'center');
}

export function drawUi(ctx, actions) {
  clickables.length = 0;
  drawHud(ctx);
  if (G.phase !== 'shop' && G.phase !== 'dayend') {
    drawSpotTabs(ctx, actions);
    drawFeats(ctx);
  }
  drawPower(ctx);
  drawBiteMark(ctx);
  drawFightBar(ctx);
  drawCatchCard(ctx, actions);
  drawLog(ctx);
  drawShop(ctx, actions);
  drawDayEnd(ctx, actions);
  drawToast(ctx);
  drawBottomBar(ctx, actions);
  drawHint(ctx);
}
