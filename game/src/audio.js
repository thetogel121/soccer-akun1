// Procedural WebAudio: kick thumps, a post clang, whistles and crowd noise.
let audioContext = null;
function context() {
  if (!audioContext) {
    try { audioContext = new (window.AudioContext || window.webkitAudioContext)(); }
    catch { audioContext = null; }
  }
  if (audioContext && audioContext.state === 'suspended') audioContext.resume();
  return audioContext;
}
function tone(freq, seconds, type, gainValue, slideTo) {
  const ctx = context(); if (!ctx) return;
  const osc = ctx.createOscillator(), gain = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, ctx.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + seconds);
  gain.gain.setValueAtTime(gainValue, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + seconds);
  osc.connect(gain).connect(ctx.destination);
  osc.start(); osc.stop(ctx.currentTime + seconds);
}
export function playKick(power) { tone(120 + power * 60, 0.12, 'sine', 0.16, 55); }
export function playPostClang() { tone(1180, 0.5, 'triangle', 0.12, 900); }
export function playWhistle(blasts) {
  for (let i = 0; i < blasts; i++) setTimeout(() => tone(2350, 0.22, 'square', 0.045), i * 300);
}
export function playGoalCheer() {
  const ctx = context(); if (!ctx) return;
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 1.6, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const source = ctx.createBufferSource(); source.buffer = buffer;
  const filter = ctx.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = 900;
  const gain = ctx.createGain(); gain.gain.value = 0.22;
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start();
  tone(523, 0.5, 'triangle', 0.08); setTimeout(() => tone(659, 0.5, 'triangle', 0.08), 160);
  setTimeout(() => tone(784, 0.8, 'triangle', 0.1), 320);
}
export function unlockAudio() { context(); }
