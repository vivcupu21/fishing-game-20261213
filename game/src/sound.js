// Lantern Tide sound: every noise is synthesised live with WebAudio —
// plucks for the cast, water for the splash, clicks for the reel,
// a small harp figure when a fish is landed. No audio files, no network.

let ctx = null;
let muted = false;

export function wakeAudio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
}

export function toggleMute() { muted = !muted; return muted; }
export function isMuted() { return muted; }

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(dur, gain = 0.1, lowpass = 900, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass;
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(amp).connect(ctx.destination);
  src.start(t0);
}

export const sfx = {
  cast()   { tone(520, 0.28, 'triangle', 0.07, 980); noise(0.18, 0.03, 2400); },
  splash() { noise(0.32, 0.14, 700); tone(220, 0.18, 'sine', 0.05, 110); },
  nibble() { tone(880, 0.07, 'sine', 0.05); },
  bite()   { tone(1175, 0.12, 'square', 0.05); tone(1568, 0.16, 'square', 0.05, null, 0.09); },
  hook()   { tone(392, 0.14, 'triangle', 0.1, 784); noise(0.2, 0.08, 1200); },
  reel()   { tone(1400 + Math.random() * 300, 0.03, 'square', 0.018); },
  strain() { tone(196, 0.2, 'sawtooth', 0.035, 147); },
  snap()   { noise(0.12, 0.16, 3200); tone(880, 0.3, 'sawtooth', 0.06, 220); },
  escape() { noise(0.4, 0.09, 600); tone(330, 0.35, 'sine', 0.06, 165); },
  caught(rarity = 0) {
    const base = [523, 587, 659, 784];
    base.forEach((f, i) => tone(f * (rarity >= 2 ? 1.5 : 1), 0.34, 'triangle', 0.09, null, i * 0.09));
    if (rarity >= 2) tone(1568, 0.6, 'sine', 0.07, null, 0.38);
    noise(0.25, 0.05, 1000);
  },
  coin()   { tone(1319, 0.09, 'square', 0.04); tone(1760, 0.18, 'square', 0.04, null, 0.07); },
  buy()    { tone(784, 0.1, 'triangle', 0.08); tone(1047, 0.16, 'triangle', 0.08, null, 0.08); },
  deny()   { tone(220, 0.16, 'square', 0.045, 185); },
  quest()  { [659, 784, 988, 1319].forEach((f, i) => tone(f, 0.3, 'triangle', 0.08, null, i * 0.1)); },
  click()  { tone(740, 0.05, 'triangle', 0.05); },
};
