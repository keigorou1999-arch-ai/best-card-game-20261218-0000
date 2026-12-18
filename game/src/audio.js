// Every sound is synthesised with Web Audio when it plays: paper slides, the thunk of a stamp,
// the counter bell for a sent letter and a dull buzz for postage due. No sound files.

let ctx = null;
let muted = false;

/** Browsers start audio only after a click or key press; call this from one. */
export function wakeAudio() {
  if (ctx === null && typeof AudioContext !== 'undefined') ctx = new AudioContext();
  if (ctx && ctx.state === 'suspended') ctx.resume();
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function noiseBurst(duration, freq, gain, q = 0.8) {
  const length = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 2);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  filter.Q.value = q;
  const amp = ctx.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ctx.destination);
  src.start();
}

function tone(freq, duration, gain, type = 'sine', at = 0) {
  const t0 = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.01);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(amp).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.05);
}

export function playSound(name) {
  if (ctx === null || muted) return;
  if (name === 'slide') noiseBurst(0.12, 2600, 0.25);
  else if (name === 'deal') noiseBurst(0.07, 3400, 0.16);
  else if (name === 'thunk') {
    noiseBurst(0.09, 500, 0.5, 1.4);
    tone(110, 0.16, 0.35, 'triangle');
  } else if (name === 'bell') {
    tone(1318, 1.1, 0.18);
    tone(1975, 0.8, 0.08, 'sine', 0.01);
  } else if (name === 'due') {
    tone(140, 0.35, 0.22, 'sawtooth');
    tone(133, 0.35, 0.18, 'sawtooth');
  } else if (name === 'hold') noiseBurst(0.25, 1200, 0.2);
  else if (name === 'win') [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.6, 0.15, 'triangle', i * 0.12));
  else if (name === 'lose') [392, 330, 262].forEach((f, i) => tone(f, 0.7, 0.14, 'triangle', i * 0.2));
}
