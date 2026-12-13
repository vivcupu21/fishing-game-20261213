// Lantern Tide engine: one fishing day, start to finish.
// Cast with a charged throw, wait for the bite, hook it, then win the
// tension fight without snapping the line or letting it go slack.
// Fish pile into the creel; the shop turns them into coins, better gear
// and fresh bait, and three feats pay bonuses along the way.

import { SPOTS, SPECIES, BAITS, GEAR, FEATS, WEATHERS } from './catalog.js';
import { WATER_Y } from './paint.js';
import { sfx } from './sound.js';

export const DAY_START = 360;    // 06:00
export const DAY_END = 1140;     // 19:00

let seed = 20261213;
export function reseed(n) { seed = n >>> 0; }
function rand() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
}
const between = (a, b) => a + rand() * (b - a);

export const G = {
  t: 0, minutes: DAY_START, spot: 0,
  weather: WEATHERS[0], weatherTimer: 95,
  phase: 'ready',            // ready | flying | waiting | bite | fight | caught | shop | dayend
  charging: false, power: 0, powerDir: 1,
  castX: 700, castY: WATER_Y, castT: 0, castFrom: { x: 356, y: 252 },
  bobberX: 700, waitTimer: 0, biteTimer: 0, nibbleAt: [],
  hooked: null, tension: 0, snapMeter: 0, slackMeter: 0, reeling: false,
  coins: 40, creel: [], log: [], lastCatch: null, caughtTimer: 0,
  baitIdx: 0, baitCounts: [Infinity, 3, 1, 2],
  gear: [0, 0, 0, 0], featsDone: [false, false, false],
  fish: [], particles: [], toast: null, rodTip: { x: 356, y: 252 },
  stats: { casts: 0, hooked: 0, caught: 0, escaped: 0, snapped: 0, bestKg: 0 },
  baitColor: BAITS[0].color, frozen: false,
};

export const creelValue = () => G.creel.reduce((s, c) => s + c.value, 0);
export const dayWorth = () => G.coins + creelValue();
export const safeTension = () => 76 + G.gear[1] * 8;      // line upgrades widen the band
export const clockText = () => {
  const h = Math.floor(G.minutes / 60), m = Math.floor(G.minutes % 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};

function toast(text, sub = '', secs = 3.2) {
  G.toast = { text, sub, until: G.t + secs };
}

function splash(x, y, n = 16, spread = 130) {
  for (let i = 0; i < n; i++) {
    G.particles.push({
      kind: 'drop', x, y, r: between(2, 4.6),
      vx: between(-spread, spread), vy: between(-240, -60),
      life: 0, maxLife: between(0.4, 0.8),
    });
  }
  G.particles.push({ kind: 'ring', x, y: WATER_Y + 5, r: 8, vx: 0, vy: 0, life: 0, maxLife: 0.9 });
}

function sparkle(x, y, color = '#ffd166', n = 14) {
  for (let i = 0; i < n; i++) {
    G.particles.push({
      kind: 'spark', x: x + between(-70, 70), y: y + between(-46, 46),
      r: between(5, 11), vx: between(-24, 24), vy: between(-46, -8),
      rot: between(0, 3), life: 0, maxLife: between(0.6, 1.2), color,
    });
  }
}

function pickSpecies() {
  const bait = BAITS[G.baitIdx];
  const luck = bait.luck + G.weather.luck + G.gear[2] * 0.34
    + Math.max(0, (G.bobberX - 760) / 900);               // far casts, rarer fish
  const weights = SPECIES.map((sp) => {
    let w = sp.spots[G.spot];
    if (w <= 0) return 0;
    w *= [1, 0.62, 0.3, 0.11][sp.rarity] * Math.pow(1 + luck, sp.rarity * 1.15);
    if (G.spot === 2 && sp.rarity >= 2) w *= 1.5;          // lantern pier after dark
    return w;
  });
  let total = weights.reduce((a, b) => a + b, 0);
  let roll = rand() * total;
  for (let i = 0; i < SPECIES.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return SPECIES[i];
  }
  return SPECIES[0];
}

function spawnAmbient() {
  G.fish = [];
  for (let i = 0; i < 10; i++) {
    const sp = pickSpeciesAmbient();
    G.fish.push({
      sp, x: between(400, 1240),
      y: WATER_Y + 52 + sp.depth * 190 + between(-16, 16),
      dir: rand() < 0.5 ? 1 : -1,
      len: between(52, 96) * (0.8 + sp.rarity * 0.16),
      speed: between(14, 34), phase: between(0, 6.28),
    });
  }
}

function pickSpeciesAmbient() {
  const weights = SPECIES.map((sp) => sp.spots[G.spot] * [1, 0.7, 0.42, 0.2][sp.rarity]);
  let roll = rand() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < SPECIES.length; i++) {
    roll -= weights[i];
    if (roll <= 0) return SPECIES[i];
  }
  return SPECIES[0];
}

export function newDay(keepProgress = false) {
  G.minutes = DAY_START;
  G.phase = 'ready';
  G.hooked = null;
  G.charging = false;
  G.weather = WEATHERS[0];
  G.weatherTimer = 95;
  if (!keepProgress) {
    G.coins = 40;
    G.creel = [];
    G.log = [];
    G.gear = [0, 0, 0, 0];
    G.baitCounts = [Infinity, 3, 1, 2];
    G.baitIdx = 0;
    G.stats = { casts: 0, hooked: 0, caught: 0, escaped: 0, snapped: 0, bestKg: 0 };
  }
  G.featsDone = [false, false, false];
  G.baitColor = BAITS[G.baitIdx].color;
  spawnAmbient();
  toast('A new day on the water', 'Hold SPACE or mouse to charge a cast — release to throw', 4.5);
}

export function setSpot(i) {
  if (G.phase !== 'ready' && G.phase !== 'shop') return;
  if (i === G.spot) return;
  G.spot = i;
  spawnAmbient();
  sfx.click();
  toast(SPOTS[i].name, SPOTS[i].blurb, 3.4);
}

export function cycleBait(dir) {
  if (G.phase !== 'ready') return;
  for (let step = 0; step < BAITS.length; step++) {
    G.baitIdx = (G.baitIdx + dir + BAITS.length) % BAITS.length;
    if (G.baitCounts[G.baitIdx] > 0) break;
  }
  G.baitColor = BAITS[G.baitIdx].color;
  sfx.click();
  const left = G.baitCounts[G.baitIdx] === Infinity ? 'plenty' : `${G.baitCounts[G.baitIdx]} left`;
  toast(`Bait: ${BAITS[G.baitIdx].name}`, `${BAITS[G.baitIdx].blurb} (${left})`, 2.6);
}

export function pressDown() {
  if (G.phase === 'ready') {
    if (G.baitCounts[G.baitIdx] <= 0) { cycleBait(1); return; }
    G.charging = true;
    G.power = 0;
    G.powerDir = 1;
  } else if (G.phase === 'bite') {
    hookFish();
  } else if (G.phase === 'waiting') {
    // struck too soon: the fish spooks, bait and all
    G.phase = 'ready';
    G.stats.escaped++;
    sfx.escape();
    splash(G.bobberX, WATER_Y, 10, 80);
    toast('Too soon!', 'Wait for the bobber to plunge and the ! to flash', 2.6);
  } else if (G.phase === 'caught') {
    G.phase = 'ready';
  }
}

export function pressUp() {
  if (G.phase === 'ready' && G.charging) {
    G.charging = false;
    const reach = 470 + (G.power / 100) * (560 + G.gear[0] * 55);
    G.bobberX = Math.min(1215, reach);
    G.castFrom = { ...G.rodTip };
    G.castT = 0;
    G.phase = 'flying';
    G.stats.casts++;
    if (G.baitCounts[G.baitIdx] !== Infinity) G.baitCounts[G.baitIdx]--;
    sfx.cast();
  }
}

function hookFish() {
  const sp = pickSpecies();
  const kg = between(sp.kg[0], sp.kg[1]);
  const sizeFrac = (kg - sp.kg[0]) / Math.max(0.01, sp.kg[1] - sp.kg[0]);
  const value = Math.round(sp.value * (0.7 + sizeFrac * 0.9));
  G.hooked = {
    sp, kg, value,
    len: 92 + sizeFrac * 78 + sp.rarity * 12,
    dist: 30 + (G.bobberX - 470) / 16,
    x: G.bobberX, y: WATER_Y + 60 + sp.depth * 170,
    dir: -1, runPhase: between(0, 6.28), tilt: 0,
  };
  G.tension = 34;
  G.snapMeter = 0;
  G.slackMeter = 0;
  G.phase = 'fight';
  G.stats.hooked++;
  sfx.hook();
  splash(G.bobberX, WATER_Y, 22, 170);
  toast('Hooked!', 'Hold to reel — ease off when tension runs into the red', 2.8);
}

function landFish() {
  const h = G.hooked;
  const entry = {
    name: h.sp.name, rarity: h.sp.rarity, kg: h.kg, value: h.value,
    spot: SPOTS[G.spot].name, clock: clockText(), sold: false,
  };
  G.creel.push(entry);
  G.log.unshift(entry);
  G.lastCatch = entry;
  G.stats.caught++;
  G.stats.bestKg = Math.max(G.stats.bestKg, h.kg);
  G.phase = 'caught';
  G.caughtTimer = 4.2;
  sfx.caught(h.sp.rarity);
  sparkle(640, 300, h.sp.rarity >= 2 ? '#ffd166' : '#bfe8d8', h.sp.rarity >= 2 ? 26 : 14);
  splash(430, WATER_Y, 18, 140);
  checkFeats();
}

function loseFish(snapped) {
  G.phase = 'ready';
  G.hooked = null;
  if (snapped) {
    G.stats.snapped++;
    sfx.snap();
    toast('The line snapped!', 'Ease off sooner — or buy a stronger line at the shop (B)', 3.2);
  } else {
    G.stats.escaped++;
    sfx.escape();
    toast('It shook the hook…', 'Keep some tension on: a slack line lets fish slip free', 3.2);
  }
  splash(G.bobberX, WATER_Y, 14, 110);
}

function checkFeats() {
  const progress = [
    G.stats.caught,
    G.log.some((c) => c.rarity >= 2) ? 1 : 0,
    dayWorth(),
  ];
  FEATS.forEach((feat, i) => {
    if (!G.featsDone[i] && progress[i] >= feat.goal) {
      G.featsDone[i] = true;
      G.coins += feat.reward;
      sfx.quest();
      toast(`Feat complete: ${feat.name}`, `+${feat.reward} coins`, 3.6);
    }
  });
}

export function openShop() {
  if (G.phase === 'ready') { G.phase = 'shop'; sfx.click(); }
}
export function closeShop() {
  if (G.phase === 'shop') { G.phase = 'ready'; sfx.click(); }
}

export function sellAll() {
  if (!G.creel.length) { sfx.deny(); return; }
  const bonus = 1 + G.gear[3] * 0.12;
  const total = Math.round(creelValue() * bonus);
  G.coins += total;
  for (const c of G.creel) c.sold = true;
  G.creel = [];
  sfx.coin();
  toast(`Sold at market: +${total} coins`, G.gear[3] ? `Creel bonus included (x${bonus.toFixed(2)})` : 'The creel is empty again', 3);
  checkFeats();
}

export function buyGear(i) {
  const gear = GEAR[i];
  const level = G.gear[i];
  if (level >= 3) { sfx.deny(); return; }
  const price = gear.prices[level + 1];
  if (G.coins < price) { sfx.deny(); toast('Not enough coins', `Sell fish first — ${gear.levels[level + 1]} costs ${price}`, 2.6); return; }
  G.coins -= price;
  G.gear[i]++;
  sfx.buy();
  toast(`Bought: ${gear.levels[level + 1]}`, gear.blurb, 3);
}

export function buyBait(i) {
  const bait = BAITS[i];
  if (!bait.pack) { sfx.deny(); return; }
  if (G.coins < bait.price) { sfx.deny(); toast('Not enough coins', `${bait.name} x${bait.pack} costs ${bait.price}`, 2.6); return; }
  G.coins -= bait.price;
  G.baitCounts[i] += bait.pack;
  sfx.buy();
  toast(`Bought: ${bait.name} x${bait.pack}`, `You now carry ${G.baitCounts[i]}`, 2.6);
}

export function update(dt, held) {
  if (G.frozen) return;
  G.t += dt;
  G.reeling = held && G.phase === 'fight';

  // the day rolls on, weather with it
  if (G.phase !== 'dayend') {
    G.minutes += dt * 1.85;                       // a day lasts about seven minutes
    G.weatherTimer -= dt * 1.85;
    if (G.weatherTimer <= 0) {
      G.weatherTimer = between(80, 130);
      const dayFrac = (G.minutes - DAY_START) / (DAY_END - DAY_START);
      G.weather = dayFrac > 0.8 ? WEATHERS[3] : WEATHERS[Math.floor(rand() * 3)];
      toast(`Weather: ${G.weather.name}`, 'Bite rates and luck shift with the sky', 2.6);
    }
    if (G.minutes >= DAY_END && (G.phase === 'ready' || G.phase === 'shop' || G.phase === 'caught')) {
      G.minutes = DAY_END;
      G.phase = 'dayend';
      sfx.quest();
    }
  }

  // ambient fish cruise their depth, turning at the edges
  for (const f of G.fish) {
    f.x += f.dir * f.speed * dt;
    f.y += Math.sin(G.t * 1.4 + f.phase) * 7 * dt;
    if (f.x > 1260) f.dir = -1;
    if (f.x < 370) f.dir = 1;
  }
  // curious fish drift toward a waiting hook
  if ((G.phase === 'waiting' || G.phase === 'bite') && G.fish.length) {
    let nearest = null, best = 1e9;
    for (const f of G.fish) {
      const d = Math.abs(f.x - G.bobberX);
      if (d < best) { best = d; nearest = f; }
    }
    if (nearest && best > 56) {
      nearest.dir = nearest.x < G.bobberX ? 1 : -1;
      nearest.x += nearest.dir * 46 * dt;
    }
  }

  if (G.charging) {
    G.power += G.powerDir * dt * 105;
    if (G.power >= 100) { G.power = 100; G.powerDir = -1; }
    if (G.power <= 0) { G.power = 0; G.powerDir = 1; }
  }

  if (G.phase === 'flying') {
    G.castT += dt / 0.85;
    const f = Math.min(1, G.castT);
    G.castX = G.castFrom.x + (G.bobberX - G.castFrom.x) * f;
    G.castY = G.castFrom.y + (WATER_Y - G.castFrom.y) * f - Math.sin(f * Math.PI) * 150;
    if (f >= 1) {
      G.phase = 'waiting';
      const bait = BAITS[G.baitIdx];
      G.waitTimer = between(2.4, 6.8) / (bait.bite * G.weather.bite);
      G.nibbleAt = [G.waitTimer * 0.45, G.waitTimer * 0.75];
      sfx.splash();
      splash(G.bobberX, WATER_Y, 14, 95);
    }
  } else if (G.phase === 'waiting') {
    G.waitTimer -= dt;
    if (G.nibbleAt.length && G.waitTimer <= G.nibbleAt[0]) {
      G.nibbleAt.shift();
      sfx.nibble();
      splash(G.bobberX, WATER_Y, 4, 42);
    }
    if (G.waitTimer <= 0) {
      G.phase = 'bite';
      G.biteTimer = 0.95;
      sfx.bite();
      splash(G.bobberX, WATER_Y, 12, 90);
    }
  } else if (G.phase === 'bite') {
    G.biteTimer -= dt;
    if (G.biteTimer <= 0) {
      G.phase = 'ready';
      G.stats.escaped++;
      sfx.escape();
      toast('It stole the bait!', 'Strike the instant the ! flashes', 2.6);
    }
  } else if (G.phase === 'fight' && G.hooked) {
    const h = G.hooked;
    h.runPhase += dt * (2.1 + h.sp.fight);
    const run = Math.max(0, Math.sin(h.runPhase)) * h.sp.fight
      + (Math.sin(h.runPhase * 0.37) > 0.86 ? h.sp.fight * 0.9 : 0);   // sudden surges
    if (held) {
      G.tension += dt * (12 + run * 27 - G.gear[0] * 2.2);
      h.dist -= dt * (11.5 + G.gear[0] * 2.1) * Math.max(0.3, 1.12 - G.tension / 135);
      if (rand() < dt * 9) sfx.reel();
    } else {
      G.tension -= dt * 36;
      h.dist += dt * (0.7 + run * 2.3);
    }
    G.tension = Math.max(0, Math.min(118, G.tension));
    h.dist = Math.min(84, h.dist);
    if (G.tension > safeTension()) {
      G.snapMeter += dt * (G.tension - safeTension()) / 15;
      if (rand() < dt * 2.4) sfx.strain();
    } else {
      G.snapMeter = Math.max(0, G.snapMeter - dt * 0.8);
    }
    if (G.tension < 9) G.slackMeter += dt * 0.5;
    else G.slackMeter = Math.max(0, G.slackMeter - dt * 1.1);
    h.x = 428 + h.dist * 7.4;
    h.y = WATER_Y + 58 + h.sp.depth * 168 + Math.sin(G.t * 5.2) * 9 - Math.max(0, 30 - h.dist) * 0.7;
    h.tilt = Math.sin(G.t * 6.4) * 0.16;
    if (rand() < dt * 5) {
      G.particles.push({
        kind: 'bubble', x: h.x + between(-30, 30), y: h.y - 14, r: between(2.5, 5.5),
        vx: between(-8, 8), vy: between(-52, -30), life: 0, maxLife: between(0.7, 1.3),
      });
    }
    if (h.dist <= 3.5) landFish();
    else if (G.snapMeter >= 1) loseFish(true);
    else if (G.slackMeter >= 1) loseFish(false);
  } else if (G.phase === 'caught') {
    G.caughtTimer -= dt;
    if (G.caughtTimer <= 0) G.phase = G.minutes >= DAY_END ? 'dayend' : 'ready';
  }

  // particles: drops fall, bubbles rise, sparks fade
  for (const p of G.particles) {
    p.life += dt;
    p.x += (p.vx ?? 0) * dt;
    p.y += (p.vy ?? 0) * dt;
    if (p.kind === 'drop') p.vy += 620 * dt;
    if (p.kind === 'ring') p.r += dt * 66;
  }
  G.particles = G.particles.filter((p) => p.life < p.maxLife);
  if (G.toast && G.t > G.toast.until) G.toast = null;
}
