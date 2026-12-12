// Synthesized sound: paper, brass, ink and bells. No audio files.

let ctx = null;
let muted = false;

function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted || !ensure()) return;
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

function noise(dur, gain = 0.1, freq = 1200, delay = 0) {
  if (muted || !ensure()) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.floor(ctx.sampleRate * dur);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(amp).connect(ctx.destination);
  src.start(t0);
}

export const sfx = {
  click() { tone(660, 0.06, 'triangle', 0.06); },
  card() { noise(0.16, 0.07, 2400); tone(440, 0.1, 'triangle', 0.05, 620); },
  hit() { noise(0.14, 0.16, 500); tone(150, 0.16, 'sine', 0.16, 60); },
  bigHit() { noise(0.24, 0.2, 380); tone(110, 0.3, 'sine', 0.22, 45); },
  block() { tone(320, 0.12, 'square', 0.05, 240); noise(0.08, 0.05, 1800); },
  coin() { tone(1320, 0.09, 'triangle', 0.08); tone(1760, 0.14, 'triangle', 0.08, null, 0.07); },
  heal() { tone(523, 0.22, 'sine', 0.09); tone(784, 0.3, 'sine', 0.09, null, 0.12); },
  death() { tone(300, 0.5, 'sawtooth', 0.07, 55); noise(0.4, 0.1, 300); },
  power() { tone(392, 0.2, 'triangle', 0.1); tone(587, 0.24, 'triangle', 0.1, null, 0.1); tone(880, 0.34, 'triangle', 0.1, null, 0.2); },
  turn() { tone(880, 0.08, 'triangle', 0.05); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.34, 'triangle', 0.11, null, i * 0.13)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.42, 'sine', 0.11, null, i * 0.17)); },
};
