// audio.js — tiny WebAudio chimes, no audio files needed.

let ctx = null;

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, start, dur, type = "sine", gain = 0.16) {
  const ac = ensure();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  const t = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  amp.gain.setValueAtTime(0, t);
  amp.gain.linearRampToValueAtTime(gain, t + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export const sfx = {
  found(combo = 0) {
    const base = 660 * Math.pow(1.059, Math.min(combo, 8));
    tone(base, 0, 0.22, "sine", 0.18);
    tone(base * 1.5, 0.07, 0.3, "sine", 0.16);
    tone(base * 2, 0.14, 0.36, "triangle", 0.1);
  },
  wrong() {
    tone(196, 0, 0.2, "square", 0.06);
    tone(147, 0.09, 0.26, "square", 0.06);
  },
  hint() {
    tone(1175, 0, 0.18, "triangle", 0.12);
    tone(1568, 0.1, 0.26, "triangle", 0.12);
  },
  win() {
    [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.11, 0.42, "triangle", 0.16));
  },
  lose() {
    [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.16, 0.4, "sine", 0.14));
  },
  tick() {
    tone(1568, 0, 0.07, "sine", 0.07);
  },
};
