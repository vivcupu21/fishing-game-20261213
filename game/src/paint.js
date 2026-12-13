// Lantern Tide painters: the whole picture is drawn with canvas paths —
// sky, shores, water, the angler, the rod, and every fish with its own
// pattern. No images are loaded; a frame is pure code, so screenshots of
// the game are renders of exactly this file plus the engine's state.

import { SPOTS } from './catalog.js';

export const W = 1280;
export const H = 720;
export const WATER_Y = 404;
export const DOCK_X = 238;          // where the angler stands
export const ROD_TIP = { x: 356, y: 252 };

const hash = (i) => {
  let n = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return n - Math.floor(n);
};

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function txt(ctx, s, x, y, size, color, align = 'left', weight = 'bold') {
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(s, x, y);
}

function gradient(ctx, y0, y1, stops) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

// ------------------------------------------------------------------ fish
// One fish, centred on (x, y), nose toward dir (+1 right, -1 left).
export function drawFish(ctx, x, y, len, dir, sp, t, opts = {}) {
  const hgt = len * 0.42;
  const wag = Math.sin(t * (opts.flap ?? 6) + (opts.phase ?? 0)) * len * 0.07;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  if (opts.tilt) ctx.rotate(opts.tilt * dir);
  if (opts.alpha !== undefined) ctx.globalAlpha = opts.alpha;
  if (sp.pattern === 'glow' || opts.glow) {
    const halo = ctx.createRadialGradient(0, 0, 4, 0, 0, len * 0.85);
    halo.addColorStop(0, 'rgba(140,240,255,0.5)');
    halo.addColorStop(1, 'rgba(140,240,255,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(-len, -len * 0.8, len * 2, len * 1.6);
  }
  // tail
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.quadraticCurveTo(-len * 0.72, -hgt * 0.62 + wag, -len * 0.78, -hgt * 0.55 + wag);
  ctx.quadraticCurveTo(-len * 0.62, wag * 0.6, -len * 0.78, hgt * 0.55 + wag);
  ctx.quadraticCurveTo(-len * 0.72, hgt * 0.62 + wag, -len * 0.42, 0);
  ctx.fill();
  // body
  const bodyPath = () => {
    ctx.beginPath();
    ctx.moveTo(len * 0.5, 0);
    ctx.quadraticCurveTo(len * 0.22, -hgt * 0.58, -len * 0.18, -hgt * 0.42);
    ctx.quadraticCurveTo(-len * 0.48, -hgt * 0.2, -len * 0.48, 0);
    ctx.quadraticCurveTo(-len * 0.48, hgt * 0.2, -len * 0.18, hgt * 0.42);
    ctx.quadraticCurveTo(len * 0.22, hgt * 0.58, len * 0.5, 0);
    ctx.closePath();
  };
  bodyPath();
  ctx.fillStyle = gradient(ctx, -hgt / 2, hgt / 2, [[0, sp.body], [0.62, sp.body], [1, sp.belly]]);
  ctx.fill();
  // pattern, clipped to the body
  ctx.save();
  bodyPath();
  ctx.clip();
  ctx.fillStyle = sp.fin;
  ctx.strokeStyle = sp.fin;
  if (sp.pattern === 'bars') {
    ctx.globalAlpha = 0.55;
    for (let i = 0; i < 4; i++) ctx.fillRect(-len * 0.3 + i * len * 0.17, -hgt / 2, len * 0.07, hgt);
  } else if (sp.pattern === 'stripe' || sp.pattern === 'arrow') {
    ctx.globalAlpha = 0.8;
    ctx.beginPath();
    ctx.moveTo(-len * 0.48, 0);
    ctx.lineTo(len * 0.34, -hgt * 0.13);
    ctx.lineTo(len * 0.5, 0);
    ctx.lineTo(len * 0.34, hgt * 0.13);
    ctx.closePath();
    ctx.fill();
  } else if (sp.pattern === 'spots' || sp.pattern === 'pearls') {
    ctx.globalAlpha = sp.pattern === 'pearls' ? 0.95 : 0.6;
    if (sp.pattern === 'pearls') ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 9; i++) {
      const px = -len * 0.38 + hash(i * 3 + len) * len * 0.72;
      const py = (hash(i * 7 + 1) - 0.5) * hgt * 0.66;
      ctx.beginPath();
      ctx.arc(px, py, len * (sp.pattern === 'pearls' ? 0.035 : 0.05), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (sp.pattern === 'scales') {
    ctx.globalAlpha = 0.4;
    ctx.lineWidth = Math.max(1.5, len * 0.02);
    for (let rI = 0; rI < 3; rI++) {
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.arc(-len * 0.34 + i * len * 0.13 + (rI % 2) * len * 0.06,
          -hgt * 0.26 + rI * hgt * 0.26, len * 0.075, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }
    }
  } else if (sp.pattern === 'patches') {
    ctx.globalAlpha = 0.9;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.ellipse(-len * 0.3 + i * len * 0.2, (hash(i * 5) - 0.5) * hgt * 0.5,
        len * 0.085, hgt * 0.19, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (sp.pattern === 'jagged') {
    ctx.globalAlpha = 0.65;
    ctx.lineWidth = Math.max(2, len * 0.035);
    ctx.beginPath();
    for (let i = 0; i <= 6; i++) {
      const px = -len * 0.44 + i * len * 0.14;
      const py = (i % 2 ? -1 : 1) * hgt * 0.16;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
  } else if (sp.pattern === 'ribbon') {
    ctx.globalAlpha = 0.75;
    ctx.lineWidth = Math.max(2, len * 0.05);
    ctx.beginPath();
    for (let i = 0; i <= 20; i++) {
      const px = -len * 0.46 + (i / 20) * len * 0.86;
      const py = Math.sin(i * 0.9) * hgt * 0.2;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
  } else if (sp.pattern === 'glow') {
    ctx.fillStyle = '#aef3ff';
    for (let i = 0; i < 6; i++) {
      ctx.beginPath();
      ctx.arc(-len * 0.36 + i * len * 0.14, hgt * 0.3, len * 0.032, 0, Math.PI * 2);
      ctx.fill();
    }
    // the little lamp on its stalk
    ctx.strokeStyle = sp.fin;
    ctx.lineWidth = Math.max(2, len * 0.025);
    ctx.beginPath();
    ctx.moveTo(len * 0.3, -hgt * 0.4);
    ctx.quadraticCurveTo(len * 0.52, -hgt * 0.85, len * 0.62, -hgt * 0.62);
    ctx.stroke();
    const lamp = ctx.createRadialGradient(len * 0.62, -hgt * 0.62, 1, len * 0.62, -hgt * 0.62, len * 0.22);
    lamp.addColorStop(0, 'rgba(220,255,255,0.95)');
    lamp.addColorStop(1, 'rgba(140,240,255,0)');
    ctx.fillStyle = lamp;
    ctx.beginPath();
    ctx.arc(len * 0.62, -hgt * 0.62, len * 0.22, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  // dorsal + side fin
  ctx.fillStyle = sp.fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.05, -hgt * 0.44);
  ctx.quadraticCurveTo(len * 0.08, -hgt * 0.78, len * 0.24, -hgt * 0.4);
  ctx.quadraticCurveTo(len * 0.08, -hgt * 0.34, -len * 0.05, -hgt * 0.44);
  ctx.fill();
  ctx.globalAlpha = 0.85;
  ctx.beginPath();
  ctx.ellipse(len * 0.12, hgt * 0.22, len * 0.13, hgt * 0.16, 0.7 + wag * 0.01, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  // whiskers for the catfish family
  if (sp.pattern === 'whiskers') {
    ctx.strokeStyle = sp.fin;
    ctx.lineWidth = Math.max(1.6, len * 0.018);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(len * 0.44, hgt * 0.08 * s);
      ctx.quadraticCurveTo(len * 0.66, hgt * 0.3 * s, len * 0.58, hgt * 0.52 * s);
      ctx.stroke();
    }
  }
  // gill + eye + mouth
  ctx.strokeStyle = 'rgba(20,30,40,0.35)';
  ctx.lineWidth = Math.max(1.5, len * 0.016);
  ctx.beginPath();
  ctx.arc(len * 0.2, 0, hgt * 0.42, -0.9, 0.9);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(len * 0.34, -hgt * 0.14, len * 0.055, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#14202b';
  ctx.beginPath(); ctx.arc(len * 0.355, -hgt * 0.14, len * 0.03, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(20,30,40,0.55)';
  ctx.beginPath();
  ctx.arc(len * 0.47, hgt * 0.05, len * 0.045, 0.4, 2.2);
  ctx.stroke();
  ctx.restore();
}

// ------------------------------------------------------------------ shore
function drawSky(ctx, G, spot) {
  ctx.fillStyle = gradient(ctx, 0, WATER_Y, [[0, spot.sky[0]], [1, spot.sky[1]]]);
  ctx.fillRect(0, 0, W, WATER_Y + 2);
  const dayFrac = (G.minutes - 360) / 780;               // 06:00 .. 19:00
  const sunX = 180 + dayFrac * 920;
  const sunY = 330 - Math.sin(Math.max(0, Math.min(1, dayFrac)) * Math.PI) * 230;
  const dusk = spot.id === 'pier' || dayFrac > 0.82;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 190);
  glow.addColorStop(0, dusk ? 'rgba(255,170,90,0.85)' : 'rgba(255,240,180,0.9)');
  glow.addColorStop(1, 'rgba(255,220,150,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
  ctx.fillStyle = dusk ? '#ffb26b' : '#fff3b0';
  ctx.beginPath(); ctx.arc(sunX, sunY, 34, 0, Math.PI * 2); ctx.fill();
  if (spot.id === 'pier') {                               // early stars + moon
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (let i = 0; i < 46; i++) {
      const sx = hash(i * 13) * W, sy = hash(i * 29) * 210;
      ctx.globalAlpha = 0.35 + hash(i) * 0.6;
      ctx.fillRect(sx, sy, 2.2, 2.2);
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#f4ecd8';
    ctx.beginPath(); ctx.arc(1120, 86, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = spot.sky[0];
    ctx.beginPath(); ctx.arc(1132, 78, 22, 0, Math.PI * 2); ctx.fill();
  }
  // clouds drifting with the breeze
  ctx.fillStyle = spot.id === 'pier' ? 'rgba(90,68,120,0.55)' : 'rgba(255,255,255,0.82)';
  for (let i = 0; i < 6; i++) {
    const cx = ((hash(i * 7) * 1400 + G.t * (6 + i * 2)) % 1500) - 110;
    const cy = 52 + hash(i * 11) * 130;
    const s = 0.7 + hash(i * 3) * 0.8;
    for (const [ox, oy, r] of [[0, 0, 34], [36, 6, 26], [-38, 8, 24], [8, -14, 26]]) {
      ctx.beginPath();
      ctx.ellipse(cx + ox * s, cy + oy * s, r * s * 1.5, r * s * 0.62, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // far shore: layered hills and a tree line
  for (const [base, amp, color, seed] of [[WATER_Y, 92, spot.far, 3], [WATER_Y, 46, spot.near, 9]]) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, base);
    for (let x = 0; x <= W; x += 32) {
      ctx.lineTo(x, base - amp * (0.45 + 0.55 * hash(seed + Math.floor(x / 32))) - Math.sin(x * 0.004 + seed) * 16);
    }
    ctx.lineTo(W, base);
    ctx.closePath();
    ctx.fill();
  }
  // birds
  ctx.strokeStyle = spot.id === 'pier' ? 'rgba(30,22,50,0.8)' : 'rgba(40,70,90,0.65)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 5; i++) {
    const bx = ((hash(i * 17) * 1300 + G.t * 22) % 1400) - 60;
    const by = 90 + hash(i * 23) * 110 + Math.sin(G.t * 2 + i) * 6;
    const flap = Math.sin(G.t * 7 + i * 2) * 5;
    ctx.beginPath();
    ctx.moveTo(bx - 13, by + flap);
    ctx.quadraticCurveTo(bx - 4, by - 5, bx, by);
    ctx.quadraticCurveTo(bx + 4, by - 5, bx + 13, by + flap);
    ctx.stroke();
  }
}

function drawWater(ctx, G, spot) {
  ctx.fillStyle = gradient(ctx, WATER_Y, H, [[0, spot.waterTop], [0.45, spot.waterDeep], [1, spot.waterDeep]]);
  ctx.fillRect(0, WATER_Y, W, H - WATER_Y);
  // sun shafts under the surface
  ctx.save();
  ctx.globalAlpha = spot.id === 'pier' ? 0.07 : 0.13;
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 7; i++) {
    const x = 420 + i * 130 + Math.sin(G.t * 0.4 + i) * 18;
    ctx.beginPath();
    ctx.moveTo(x, WATER_Y);
    ctx.lineTo(x + 46, WATER_Y);
    ctx.lineTo(x + 130, H);
    ctx.lineTo(x + 40, H);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  // sandy floor with rocks
  ctx.fillStyle = spot.sand;
  ctx.beginPath();
  ctx.moveTo(0, H);
  for (let x = 0; x <= W; x += 40) ctx.lineTo(x, 678 - hash(Math.floor(x / 40) * 3) * 22);
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(90,90,100,0.55)';
  for (let i = 0; i < 12; i++) {
    const x = 330 + hash(i * 31) * 920, y = 668 + hash(i * 7) * 34;
    ctx.beginPath();
    ctx.ellipse(x, y, 16 + hash(i) * 30, 8 + hash(i * 3) * 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // surface sparkle lines
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const x = hash(i * 41) * W;
    const y = WATER_Y + 4 + hash(i * 13) * 26;
    const len = 18 + hash(i * 7) * 44;
    const drift = Math.sin(G.t * 1.6 + i * 1.7) * 7;
    ctx.globalAlpha = 0.18 + hash(i * 3) * 0.4;
    ctx.beginPath();
    ctx.moveTo(x + drift, y);
    ctx.lineTo(x + drift + len, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fillRect(0, WATER_Y - 1.5, W, 3);
}

function drawDecor(ctx, G, spot) {
  if (spot.decor === 'mangrove') {
    // root arches and leafy crowns at both edges
    for (const side of [0, 1]) {
      const bx = side ? 1216 : 64;
      ctx.strokeStyle = '#4a3826';
      ctx.lineWidth = 13;
      ctx.beginPath();
      ctx.moveTo(bx, WATER_Y + 66);
      ctx.quadraticCurveTo(bx + (side ? -26 : 26), 300, bx + (side ? -8 : 8), 208);
      ctx.stroke();
      ctx.lineWidth = 7;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(bx, WATER_Y + 30);
        ctx.quadraticCurveTo(bx + (side ? -1 : 1) * (34 + i * 22), WATER_Y + 66,
          bx + (side ? -1 : 1) * (58 + i * 26), WATER_Y + 104);
        ctx.stroke();
      }
      for (let i = 0; i < 16; i++) {
        const lx = bx + (hash(i * 7 + side * 40) - 0.5) * 190;
        const ly = 150 + hash(i * 13 + side) * 110;
        ctx.fillStyle = i % 3 ? '#3f7d5e' : '#57a06f';
        ctx.beginPath();
        ctx.ellipse(lx, ly, 44, 26, hash(i) * 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // reeds in the shallows
    ctx.strokeStyle = '#2f6f4f';
    ctx.lineWidth = 3.4;
    for (let i = 0; i < 22; i++) {
      const x = 350 + hash(i * 19) * 880;
      const sway = Math.sin(G.t * 1.3 + i) * 5;
      ctx.beginPath();
      ctx.moveTo(x, 688);
      ctx.quadraticCurveTo(x + sway, 600, x + sway * 1.8, 520 + hash(i * 5) * 70);
      ctx.stroke();
    }
  } else if (spot.decor === 'coral') {
    const corals = ['#ff8a70', '#ffb4a2', '#c77dff', '#ff6b9d', '#ffd166'];
    for (let i = 0; i < 15; i++) {
      const x = 360 + hash(i * 23) * 880;
      const base = 692 - hash(i * 7) * 18;
      ctx.strokeStyle = corals[i % corals.length];
      ctx.lineCap = 'round';
      for (let b = 0; b < 5; b++) {
        ctx.lineWidth = 7 - b;
        const lean = (hash(i * 31 + b) - 0.5) * 64;
        const tall = 34 + hash(i * 13 + b) * 58;
        ctx.beginPath();
        ctx.moveTo(x, base);
        ctx.quadraticCurveTo(x + lean * 0.4, base - tall * 0.6, x + lean, base - tall);
        ctx.stroke();
        ctx.fillStyle = corals[(i + b) % corals.length];
        ctx.beginPath();
        ctx.arc(x + lean, base - tall, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.lineCap = 'butt';
    // sea fans
    ctx.strokeStyle = 'rgba(199,125,255,0.5)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const x = 480 + i * 220, y = 660;
      for (let r = -3; r <= 3; r++) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + r * 16, y - 62 + Math.abs(r) * 7);
        ctx.stroke();
      }
    }
  } else {
    // lantern pier: posts, a string of paper lanterns, fireflies
    ctx.strokeStyle = 'rgba(20,14,38,0.9)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(300, 128);
    ctx.quadraticCurveTo(790, 216, 1276, 108);
    ctx.stroke();
    for (let i = 0; i < 11; i++) {
      const f = i / 10;
      const x = 316 + f * 944;
      const y = 132 + Math.sin(f * Math.PI) * 62 - f * 16;
      const sway = Math.sin(G.t * 1.1 + i * 1.3) * 4;
      const warm = ['#ffd166', '#ff9e6b', '#ffe8a3', '#ff8fab'][i % 4];
      const halo = ctx.createRadialGradient(x + sway, y + 22, 3, x + sway, y + 22, 52);
      halo.addColorStop(0, 'rgba(255,205,110,0.75)');
      halo.addColorStop(1, 'rgba(255,205,110,0)');
      ctx.fillStyle = halo;
      ctx.fillRect(x + sway - 54, y - 32, 108, 108);
      ctx.strokeStyle = 'rgba(20,14,38,0.9)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + sway, y + 8); ctx.stroke();
      ctx.fillStyle = warm;
      ctx.beginPath();
      ctx.ellipse(x + sway, y + 24, 15, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(160,80,30,0.55)';
      ctx.lineWidth = 1.4;
      for (const oy of [-9, 0, 9]) {
        ctx.beginPath();
        ctx.ellipse(x + sway, y + 24 + oy, 15 - Math.abs(oy) * 0.5, 4.5, 0, 0, Math.PI);
        ctx.stroke();
      }
    }
    for (let i = 0; i < 26; i++) {
      const fx = 340 + hash(i * 37) * 900 + Math.sin(G.t * 0.7 + i * 2.4) * 26;
      const fy = 300 + hash(i * 17) * 150 + Math.cos(G.t * 0.9 + i) * 16;
      ctx.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(G.t * 1.8 + i * 1.9));
      ctx.fillStyle = '#ffe89a';
      ctx.beginPath(); ctx.arc(fx, fy, 2.6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

function drawDockAndAngler(ctx, G, spot) {
  // dock planks reaching in from the left
  ctx.fillStyle = '#7a5a3c';
  ctx.fillRect(0, WATER_Y - 16, 330, 16);
  ctx.fillStyle = '#8f6b46';
  for (let x = 4; x < 326; x += 44) ctx.fillRect(x, WATER_Y - 16, 38, 6);
  ctx.fillStyle = '#5d4330';
  for (const px of [36, 150, 292]) ctx.fillRect(px, WATER_Y, 15, 118);
  ctx.strokeStyle = 'rgba(40,26,16,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, WATER_Y - 1); ctx.lineTo(330, WATER_Y - 1); ctx.stroke();
  // the creel and bait tin waiting on the planks
  ctx.fillStyle = '#a8763e';
  rr(ctx, 66, WATER_Y - 52, 62, 38, 7); ctx.fill();
  ctx.strokeStyle = '#7c5527'; ctx.lineWidth = 3;
  for (const oy of [-40, -28]) { ctx.beginPath(); ctx.moveTo(66, WATER_Y + oy); ctx.lineTo(128, WATER_Y + oy); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(97, WATER_Y - 52, 24, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = '#c94f4f';
  rr(ctx, 140, WATER_Y - 40, 34, 26, 5); ctx.fill();
  ctx.fillStyle = '#e8e2d4';
  ctx.fillRect(140, WATER_Y - 40, 34, 8);

  const ax = DOCK_X, ay = WATER_Y - 16;                  // feet on the dock
  const bob = Math.sin(G.t * 1.8) * 1.6;
  const lean = G.phase === 'fight' ? -7 : G.charging ? 5 : 0;
  // legs, boots, coat
  ctx.strokeStyle = '#33415c';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(ax - 4, ay - 62 + bob); ctx.lineTo(ax - 14, ay - 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax + 8, ay - 62 + bob); ctx.lineTo(ax + 20, ay - 4); ctx.stroke();
  ctx.fillStyle = '#26303f';
  ctx.fillRect(ax - 26, ay - 8, 24, 8);
  ctx.fillRect(ax + 10, ay - 8, 24, 8);
  ctx.fillStyle = '#2e7d6b';
  ctx.beginPath();
  ctx.moveTo(ax - 24 + lean, ay - 58 + bob);
  ctx.quadraticCurveTo(ax - 28 + lean, ay - 118 + bob, ax - 6 + lean, ay - 126 + bob);
  ctx.lineTo(ax + 24 + lean, ay - 122 + bob);
  ctx.quadraticCurveTo(ax + 30 + lean, ay - 84 + bob, ax + 22, ay - 56 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2c14e';                              // scarf
  ctx.fillRect(ax - 12 + lean, ay - 130 + bob, 34, 11);
  ctx.beginPath();
  ctx.moveTo(ax - 10 + lean, ay - 120 + bob);
  ctx.lineTo(ax - 26 + lean + Math.sin(G.t * 3) * 4, ay - 88 + bob);
  ctx.lineTo(ax - 4 + lean, ay - 92 + bob);
  ctx.closePath();
  ctx.fill();
  // head + wide straw hat
  ctx.fillStyle = '#f0c297';
  ctx.beginPath(); ctx.arc(ax + 8 + lean, ay - 146 + bob, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8c877';
  ctx.beginPath(); ctx.ellipse(ax + 8 + lean, ay - 158 + bob, 34, 8, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(ax + 8 + lean, ay - 166 + bob, 19, 12, 0, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#c94f4f';
  ctx.fillRect(ax - 11 + lean, ay - 162 + bob, 38, 6);
  ctx.fillStyle = '#26303f';
  ctx.beginPath(); ctx.arc(ax + 18 + lean, ay - 145 + bob, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#b97e56';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(ax + 16 + lean, ay - 136 + bob, 6, 0.2, 1.7); ctx.stroke();
  // arms to the rod grip
  const grip = { x: ax + 52 + lean, y: ay - 104 + bob };
  ctx.strokeStyle = '#2e7d6b';
  ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(ax + 16 + lean, ay - 116 + bob); ctx.lineTo(grip.x - 8, grip.y + 8); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ax + 20 + lean, ay - 108 + bob); ctx.lineTo(grip.x + 16, grip.y - 4); ctx.stroke();
  ctx.fillStyle = '#f0c297';
  ctx.beginPath(); ctx.arc(grip.x - 6, grip.y + 7, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(grip.x + 17, grip.y - 5, 7, 0, Math.PI * 2); ctx.fill();
  // reel
  ctx.fillStyle = '#8a94a6';
  ctx.beginPath(); ctx.arc(grip.x + 2, grip.y + 16, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4a5468';
  ctx.beginPath(); ctx.arc(grip.x + 2, grip.y + 16, 4.5, 0, Math.PI * 2); ctx.fill();
  if (G.reeling) {
    const a = G.t * 22;
    ctx.strokeStyle = '#4a5468';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(grip.x + 2, grip.y + 16);
    ctx.lineTo(grip.x + 2 + Math.cos(a) * 15, grip.y + 16 + Math.sin(a) * 15);
    ctx.stroke();
  }
  // rod: a bending taper from grip to tip
  const bend = G.phase === 'fight' ? G.tension * 0.55 : G.charging ? -G.power * 0.34 : 6;
  const tip = { x: ROD_TIP.x, y: ROD_TIP.y + bend };
  G.rodTip = tip;
  ctx.strokeStyle = '#6b4a2f';
  ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const f0 = i / 7, f1 = (i + 1) / 7;
    const px = (f) => grip.x + (tip.x - grip.x) * f + Math.sin(f * Math.PI) * bend * 0.55;
    const py = (f) => grip.y + (tip.y - grip.y) * f - Math.sin(f * Math.PI) * 14;
    ctx.lineWidth = 6.5 - i * 0.78;
    ctx.beginPath();
    ctx.moveTo(px(f0), py(f0));
    ctx.lineTo(px(f1), py(f1));
    ctx.stroke();
  }
  ctx.lineCap = 'butt';
  return tip;
}

function drawLine(ctx, G) {
  const tip = G.rodTip ?? ROD_TIP;
  ctx.strokeStyle = 'rgba(240,246,250,0.92)';
  ctx.lineWidth = 1.8;
  if (G.phase === 'ready' || G.phase === 'shop' || G.phase === 'dayend') {
    // line hangs slack to a bobber resting by the dock
    const bx = 392, by = WATER_Y + 3 + Math.sin(G.t * 2.2) * 2.4;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + bx) / 2, Math.max(tip.y, by) + 34, bx, by);
    ctx.stroke();
    drawBobber(ctx, bx, by);
    return;
  }
  if (G.phase === 'flying') {
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo((tip.x + G.castX) / 2, Math.min(tip.y, G.castY) - 46, G.castX, G.castY);
    ctx.stroke();
    drawBobber(ctx, G.castX, G.castY);
    return;
  }
  // in the water: line to the bobber, then down to the hook (or the fish)
  const bx = G.bobberX, by = WATER_Y + 3 + Math.sin(G.t * 2.6) * 2.6 + (G.phase === 'bite' ? 7 : 0);
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  const sag = G.phase === 'fight' ? 6 : 42;
  ctx.quadraticCurveTo((tip.x + bx) / 2, Math.max(tip.y, by) + sag, bx, by);
  ctx.stroke();
  drawBobber(ctx, bx, by);
  const hook = G.phase === 'fight' && G.hooked
    ? { x: G.hooked.x + G.hooked.dir * G.hooked.len * 0.46, y: G.hooked.y }
    : { x: bx + Math.sin(G.t * 1.4) * 6, y: WATER_Y + 86 + Math.sin(G.t * 1.1) * 8 };
  ctx.strokeStyle = 'rgba(230,240,246,0.75)';
  ctx.beginPath();
  ctx.moveTo(bx, by + 4);
  ctx.quadraticCurveTo(bx + 10, (by + hook.y) / 2, hook.x, hook.y);
  ctx.stroke();
  if (!(G.phase === 'fight' && G.hooked)) {
    // the baited hook itself, glinting
    ctx.strokeStyle = '#d7dee8';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(hook.x, hook.y + 7, 7, Math.PI * 0.9, Math.PI * 2.15);
    ctx.stroke();
    ctx.fillStyle = G.baitColor;
    ctx.beginPath();
    ctx.ellipse(hook.x + 3, hook.y + 2, 8, 5.5, 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
  // ripples around the bobber
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  for (let i = 0; i < 3; i++) {
    const r = 12 + ((G.t * 22 + i * 15) % 44);
    ctx.globalAlpha = 0.55 * (1 - r / 58);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(bx, WATER_Y + 5, r, r * 0.24, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function drawBobber(ctx, x, y) {
  ctx.fillStyle = '#e2543e';
  ctx.beginPath(); ctx.arc(x, y, 9, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#f6f0e6';
  ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#26303f';
  ctx.fillRect(x - 1.6, y - 17, 3.2, 9);
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.arc(x, y - 19, 3.6, 0, Math.PI * 2); ctx.fill();
}

function drawParticles(ctx, G) {
  for (const p of G.particles) {
    const a = Math.max(0, p.life / p.maxLife);
    if (p.kind === 'drop') {
      ctx.globalAlpha = a * 0.9;
      ctx.fillStyle = '#dff4ff';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    } else if (p.kind === 'bubble') {
      ctx.globalAlpha = a * 0.65;
      ctx.strokeStyle = '#eaf9ff';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.stroke();
    } else if (p.kind === 'spark') {
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color ?? '#ffd166';
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot ?? 0);
      ctx.fillRect(-p.r, -1.6, p.r * 2, 3.2);
      ctx.fillRect(-1.6, -p.r, 3.2, p.r * 2);
      ctx.restore();
    } else if (p.kind === 'ring') {
      ctx.globalAlpha = a * 0.7;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.r, p.r * 0.26, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.globalAlpha = 1;
  if (G.weather.id === 'rain') {
    ctx.strokeStyle = 'rgba(210,235,255,0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 90; i++) {
      const x = (hash(i * 43) * 1400 + G.t * 260) % 1340 - 30;
      const y = (hash(i * 29) * 760 + G.t * 620) % 760 - 20;
      ctx.moveTo(x, y);
      ctx.lineTo(x - 7, y + 22);
    }
    ctx.stroke();
  }
}

// The full scene, back to front. UI panels live in screens.js.
export function drawScene(ctx, G) {
  const spot = SPOTS[G.spot];
  drawSky(ctx, G, spot);
  drawWater(ctx, G, spot);
  drawDecor(ctx, G, spot);
  // ambient fish, dimmer with depth
  for (const f of G.fish) {
    if (G.hooked && f === G.hooked.ref) continue;
    drawFish(ctx, f.x, f.y, f.len, f.dir, f.sp, G.t, { phase: f.phase, alpha: 0.92 });
  }
  if (G.hooked && (G.phase === 'fight' || G.phase === 'caught')) {
    const h = G.hooked;
    drawFish(ctx, h.x, h.y, h.len, h.dir, h.sp, G.t, { flap: 11, tilt: h.tilt ?? 0 });
  }
  drawDockAndAngler(ctx, G, spot);
  drawLine(ctx, G);
  drawParticles(ctx, G);
  // dusk settles over everything late in the day
  const dayFrac = (G.minutes - 360) / 780;
  if (dayFrac > 0.78 && spot.id !== 'pier') {
    ctx.fillStyle = `rgba(70,40,90,${(dayFrac - 0.78) * 0.85})`;
    ctx.fillRect(0, 0, W, H);
  }
}
