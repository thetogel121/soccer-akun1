// Procedural WebAudio: rain hiss, crowd swell, whistle, kicks and the post clang.
export function createAudio() {
  let ctx = null, crowdGain = null;
  function ensure() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return false; }
    const len = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) { const white = Math.random() * 2 - 1; last = (last + 0.03 * white) / 1.03; data[i] = last * 3.2; }
    const src = ctx.createBufferSource(); src.buffer = buffer; src.loop = true;
    const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 900;
    crowdGain = ctx.createGain(); crowdGain.gain.value = 0.05;
    src.connect(filter).connect(crowdGain).connect(ctx.destination); src.start();
    return true;
  }
  function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null) {
    if (!ensure()) return;
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
    g.gain.setValueAtTime(gain, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(g).connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime + dur);
  }
  return {
    unlock() { ensure(); },
    setCrowd(level) { if (crowdGain) crowdGain.gain.value = 0.035 + level * 0.09; },
    whistle(times = 1) { for (let i = 0; i < times; i++) setTimeout(() => tone(2350, 0.22, 'square', 0.045, 2100), i * 300); },
    kick(power = 0.5) { tone(120 + power * 60, 0.14, 'sine', 0.16, 55); },
    thud() { tone(85, 0.18, 'sine', 0.18, 45); },
    clang() { tone(1180, 0.5, 'triangle', 0.12, 940); tone(1760, 0.34, 'triangle', 0.07, 1500); },
    roar(level = 0.7) {
      if (!ensure()) return;
      crowdGain.gain.cancelScheduledValues(ctx.currentTime);
      crowdGain.gain.setValueAtTime(0.05 + level * 0.16, ctx.currentTime);
      crowdGain.gain.exponentialRampToValueAtTime(0.06, ctx.currentTime + 2.6);
      for (let i = 0; i < 5; i++) setTimeout(() => tone(520 + Math.random() * 380, 0.5, 'sawtooth', 0.018, 700), i * 130);
    },
  };
}
