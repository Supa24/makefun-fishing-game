// Tiny WebAudio synth: every sound is generated, no audio files.
// Created lazily on the first user gesture (browser autoplay rules).
let ctx = null, muted = false;
export function setMuted(v) { muted = v; }
export function isMuted() { return muted; }

function ac() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return;
  const c = ac(); if (!c) return;
  const t = c.currentTime + delay;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination);
  o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, gain = 0.1, freq = 900, delay = 0) {
  if (muted) return;
  const c = ac(); if (!c) return;
  const t = c.currentTime + delay;
  const buf = c.createBuffer(1, c.sampleRate * dur, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = c.createBufferSource(); src.buffer = buf;
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
  const g = c.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(c.destination);
  src.start(t);
}

export function playCue(name) {
  switch (name) {
    case 'cast': noise(0.28, 0.06, 1600); tone(520, 0.22, 'sine', 0.04, 240); break;
    case 'splash': noise(0.3, 0.14, 700); tone(300, 0.18, 'sine', 0.06, 140); break;
    case 'bite': tone(880, 0.1, 'square', 0.07); tone(1174, 0.14, 'square', 0.07, null, 0.1); break;
    case 'hook': tone(392, 0.12, 'triangle', 0.12); tone(587, 0.16, 'triangle', 0.12, null, 0.09); break;
    case 'run': noise(0.35, 0.05, 2400); break; // line singing off the reel
    case 'snap': noise(0.12, 0.2, 3200); tone(1200, 0.25, 'sawtooth', 0.06, 180); break;
    case 'escape': tone(440, 0.3, 'sine', 0.08, 220); break;
    case 'catch': [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.11, null, i * 0.1)); break;
    case 'buy': tone(988, 0.1, 'square', 0.06); tone(1318, 0.16, 'square', 0.06, null, 0.08); break;
    case 'dayEnd': [392, 330, 262].forEach((f, i) => tone(f, 0.35, 'sine', 0.09, null, i * 0.18)); break;
    default: break;
  }
}
