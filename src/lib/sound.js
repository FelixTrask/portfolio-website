// Tiny synthesized UI sounds — no audio files, just Web Audio oscillators.
let ctx;
let enabled = true;

export function setSoundEnabled(value) {
  enabled = value;
}

function audio() {
  if (!enabled) return null;
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone({ from, to, duration, type = 'sine', gain = 0.18, delay = 0 }) {
  const ac = audio();
  if (!ac) return;
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + duration);
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(gain, t + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + duration + 0.02);
}

export const sounds = {
  pop() {
    const base = 520 + Math.random() * 380;
    tone({ from: base, to: base * 2.4, duration: 0.09, gain: 0.22 });
  },
  chime() {
    tone({ from: 880, to: 880, duration: 0.5, gain: 0.08, type: 'triangle' });
    tone({ from: 1318, to: 1318, duration: 0.6, gain: 0.06, type: 'triangle', delay: 0.09 });
  },
  click() {
    tone({ from: 1400, to: 900, duration: 0.04, gain: 0.06, type: 'triangle' });
  },
  plop() {
    tone({ from: 300, to: 140, duration: 0.14, gain: 0.12 });
  },
};
