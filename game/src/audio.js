// Synthesised WebAudio sound: boot thumps, post pings, referee whistles
// and a crowd roar built from filtered noise. No audio files, no network.

let ctx = null;
let master = null;

function ensureAudio() {
  if (ctx) {
    if (ctx.state === "suspended") ctx.resume();
    return true;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return false;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  return true;
}

function tone(freq, dur, type, gain, slideTo) {
  if (!ensureAudio()) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
  amp.gain.setValueAtTime(gain, ctx.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
  osc.connect(amp).connect(master);
  osc.start();
  osc.stop(ctx.currentTime + dur);
}

function noiseBurst(dur, gain, filterFreq) {
  if (!ensureAudio()) return;
  const buffer = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = filterFreq;
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(gain, ctx.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
  source.connect(filter).connect(amp).connect(master);
  source.start();
}

export function playCue(name) {
  switch (name) {
    case "pass": tone(150, 0.09, "sine", 0.35, 80); break;
    case "through": tone(190, 0.12, "sine", 0.4, 95); break;
    case "shot": tone(110, 0.22, "sine", 0.65, 55); noiseBurst(0.18, 0.25, 900); break;
    case "post": tone(1240, 0.5, "triangle", 0.3, 1180); break;
    case "block": tone(95, 0.14, "square", 0.22, 60); break;
    case "tackle": noiseBurst(0.16, 0.4, 500); tone(80, 0.16, "sine", 0.4, 45); break;
    case "catch": tone(220, 0.1, "sine", 0.3, 160); break;
    case "whistle":
      tone(2350, 0.16, "square", 0.12, 2400);
      setTimeout(() => tone(2350, 0.22, "square", 0.12, 2400), 190);
      break;
    case "goal":
      noiseBurst(1.6, 0.85, 1100);
      tone(523, 0.35, "triangle", 0.3);
      setTimeout(() => tone(659, 0.35, "triangle", 0.3), 160);
      setTimeout(() => tone(784, 0.6, "triangle", 0.35), 330);
      break;
    default: break;
  }
}

export function unlockAudio() {
  ensureAudio();
}
