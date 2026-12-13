// Lantern Tide — boot, input and the frame loop.
// Keyboard and mouse both fish: hold SPACE or the mouse button to charge
// a cast and to reel, release to throw and to ease the tension.
// 1/2/3 change shore, Q/E change bait, B opens the market stall,
// L the catch log, M mutes. Everything runs offline from these files.

import { SPECIES, WEATHERS, BAITS } from './catalog.js';
import { drawScene, W, H, WATER_Y } from './paint.js';
import {
  G, newDay, setSpot, cycleBait, pressDown, pressUp, update,
  openShop, closeShop, sellAll, buyGear, buyBait, reseed,
} from './engine.js';
import { drawUi, clickables, setLogOpen, logOpen } from './screens.js';
import { wakeAudio, toggleMute, sfx } from './sound.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let held = false;

const actions = {
  spot: (i) => setSpot(i),
  bait: (i) => {
    if (G.phase !== 'ready') return;
    G.baitIdx = i;
    G.baitColor = BAITS[i].color;
    sfx.click();
  },
  shop: () => (G.phase === 'shop' ? closeShop() : openShop()),
  log: () => { setLogOpen(!logOpen); sfx.click(); },
  mute: () => { toggleMute(); sfx.click(); },
  continue: () => { if (G.phase === 'caught') G.phase = 'ready'; },
  closeShop: () => closeShop(),
  buyGear: (i) => buyGear(i),
  buyBait: (i) => buyBait(i),
  sell: () => sellAll(),
  sellSleep: () => { sellAll(); },
  newDay: () => { newDay(true); setLogOpen(false); },
};

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

canvas.addEventListener('mousedown', (event) => {
  wakeAudio();
  const p = canvasPoint(event);
  for (let i = clickables.length - 1; i >= 0; i--) {
    const c = clickables[i];
    if (p.x >= c.x && p.x <= c.x + c.w && p.y >= c.y && p.y <= c.y + c.h) {
      c.action();
      return;
    }
  }
  held = true;
  pressDown();
});
window.addEventListener('mouseup', () => {
  if (held) pressUp();
  held = false;
});

window.addEventListener('keydown', (event) => {
  wakeAudio();
  if (event.repeat) return;
  const k = event.key.toLowerCase();
  if (k === ' ') {
    event.preventDefault();
    held = true;
    pressDown();
  } else if (k === '1' || k === '2' || k === '3') setSpot(Number(k) - 1);
  else if (k === 'q') cycleBait(-1);
  else if (k === 'e') cycleBait(1);
  else if (k === 'b') actions.shop();
  else if (k === 'l') actions.log();
  else if (k === 'm') actions.mute();
  else if (k === 'escape') { closeShop(); setLogOpen(false); }
  else if (k === 'r' && G.phase === 'dayend') actions.newDay();
});
window.addEventListener('keyup', (event) => {
  if (event.key === ' ') {
    pressUp();
    held = false;
  }
});

// ---------------------------------------------------------- photo poses
// #shot1..#shot4 compose four honest moments of the real game — a fight
// at the lantern pier, a waiting bobber over coral, a landed koi with
// the log open, and the market stall — so screenshots render this code.
function pose(shot) {
  reseed(7100 + shot * 131);
  newDay(false);
  G.toast = null;
  const entry = (name, rarity, kg, value, sold = false) =>
    ({ name, rarity, kg, value, spot: '', clock: '', sold });
  if (shot === 1) {
    setSpot(2);
    G.minutes = 1115;
    G.weather = WEATHERS[3];
    G.coins = 128;
    G.stats.caught = 7;
    G.stats.bestKg = 3.9;
    G.creel = [entry('Lantern Koi', 2, 2.8, 68), entry('Suncoin Carp', 1, 1.9, 24), entry('Mudwhisker', 0, 1.2, 9)];
    G.log = [...G.creel];
    G.featsDone = [true, true, true];
    G.baitIdx = 2;
    G.baitColor = '#b8f26d';
    G.phase = 'fight';
    G.bobberX = 712;
    G.tension = 57;
    const sp = SPECIES.find((s) => s.name === 'Gilded Arrowfish');
    G.hooked = { sp, kg: 3.4, value: 126, len: 196, dist: 38, x: 428 + 38 * 7.4, y: WATER_Y + 96, dir: -1, runPhase: 1, tilt: -0.1 };
    G.t = 12.4;
  } else if (shot === 2) {
    setSpot(1);
    G.minutes = 645;
    G.weather = WEATHERS[1];
    G.coins = 86;
    G.stats.caught = 4;
    G.creel = [entry('Coral Drummer', 1, 1.4, 26), entry('Glass Minnow', 0, 0.2, 4)];
    G.log = [...G.creel];
    G.baitIdx = 1;
    G.baitColor = '#ff9db0';
    G.phase = 'waiting';
    G.bobberX = 930;
    G.t = 7.8;
    if (G.fish[0]) { G.fish[0].x = 1004; G.fish[0].y = WATER_Y + 92; G.fish[0].dir = -1; }
    if (G.fish[1]) { G.fish[1].x = 852; G.fish[1].y = WATER_Y + 128; G.fish[1].dir = 1; }
  } else if (shot === 3) {
    setSpot(0);
    G.minutes = 905;
    G.weather = WEATHERS[0];
    G.coins = 142;
    G.stats.caught = 8;
    G.stats.bestKg = 2.84;
    G.log = [
      entry('Lantern Koi', 2, 2.84, 68),
      entry('Suncoin Carp', 1, 2.31, 27),
      entry('Ribbon Eel', 1, 1.12, 25),
      entry('Mudwhisker', 0, 1.86, 11),
      entry('Puddle Perch', 0, 0.64, 7),
      entry('Glass Minnow', 0, 0.21, 4, true),
    ];
    G.creel = G.log.filter((c) => !c.sold);
    G.lastCatch = G.log[0];
    G.featsDone = [true, true, true];
    G.phase = 'caught';
    setLogOpen(true);
    G.t = 20.2;
  } else if (shot === 4) {
    setSpot(2);
    G.minutes = 1040;
    G.weather = WEATHERS[3];
    G.coins = 214;
    G.stats.caught = 11;
    G.stats.bestKg = 5.2;
    G.gear = [2, 1, 1, 1];
    G.baitCounts = [Infinity, 8, 3, 5];
    G.creel = [
      entry('Velvet Catfish', 2, 4.1, 57), entry('Lantern Koi', 2, 2.2, 52),
      entry('Suncoin Carp', 1, 1.7, 21), entry('Mudwhisker', 0, 1.4, 10),
    ];
    G.log = [...G.creel];
    G.featsDone = [true, true, true];
    G.phase = 'shop';
    G.t = 31.6;
  }
  G.toast = null;
  G.frozen = true;
}

const shotMatch = window.location.hash.match(/shot([1-4])/);
if (shotMatch) pose(Number(shotMatch[1]));
else newDay(false);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt, held);
  drawScene(ctx, G);
  drawUi(ctx, actions);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
