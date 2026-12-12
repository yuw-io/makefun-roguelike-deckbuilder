// All sound is synthesized with WebAudio — no audio files, nothing to load.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function tone(freq, dur, type = "sine", gain = 0.16, slideTo = null, delay = 0) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(dur, gain = 0.12, delay = 0) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const len = Math.floor(ac.sampleRate * dur);
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 1400;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  card() { noise(0.09, 0.07); tone(620, 0.08, "triangle", 0.06, 900); },
  hit() { noise(0.14, 0.16); tone(160, 0.16, "square", 0.1, 70); },
  bigHit() { noise(0.26, 0.22); tone(110, 0.3, "square", 0.16, 48); },
  block() { tone(340, 0.12, "triangle", 0.13, 520); tone(680, 0.1, "sine", 0.07, null, 0.03); },
  hurt() { tone(220, 0.2, "sawtooth", 0.12, 110); },
  heal() { tone(523, 0.18, "sine", 0.11); tone(784, 0.24, "sine", 0.11, null, 0.1); },
  gold() { tone(988, 0.1, "square", 0.06); tone(1319, 0.16, "square", 0.06, null, 0.07); },
  power() { tone(392, 0.3, "triangle", 0.12, 784); tone(587, 0.34, "sine", 0.1, 1175, 0.08); },
  potion() { tone(440, 0.16, "sine", 0.1, 880); noise(0.12, 0.05, 0.05); },
  death() { tone(300, 0.5, "sawtooth", 0.1, 55); noise(0.4, 0.1); },
  victory() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.34, "triangle", 0.13, null, i * 0.13)); },
  defeat() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.42, "triangle", 0.13, null, i * 0.18)); },
  click() { tone(700, 0.05, "triangle", 0.05); },
  turn() { tone(494, 0.14, "triangle", 0.09); tone(740, 0.16, "triangle", 0.09, null, 0.09); },
};
