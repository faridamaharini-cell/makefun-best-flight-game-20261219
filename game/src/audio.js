// Synthesised sound: engine hum tied to throttle, wind, chimes and thuds.
// Everything is generated with WebAudio; the game ships no audio files.

export function createAudio() {
  let ctx = null, engineOsc = null, engineGain = null, windGain = null, muted = false;

  function ensure() {
    if (ctx) return true;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch { return false; }
    engineOsc = ctx.createOscillator();
    engineOsc.type = "sawtooth";
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 420;
    engineGain = ctx.createGain();
    engineGain.gain.value = 0;
    engineOsc.connect(filter).connect(engineGain).connect(ctx.destination);
    engineOsc.start();

    const noise = ctx.createBufferSource();
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    noise.buffer = buffer;
    noise.loop = true;
    const windFilter = ctx.createBiquadFilter();
    windFilter.type = "bandpass";
    windFilter.frequency.value = 900;
    windGain = ctx.createGain();
    windGain.gain.value = 0;
    noise.connect(windFilter).connect(windGain).connect(ctx.destination);
    noise.start();
    return true;
  }

  function tone(freq, seconds, type = "sine", volume = 0.16, slideTo = null) {
    if (!ensure() || muted) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + seconds);
    gain.gain.setValueAtTime(volume, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + seconds);
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + seconds);
  }

  return {
    unlock() { if (ensure() && ctx.state === "suspended") ctx.resume(); },
    toggleMute() { muted = !muted; return muted; },
    update(throttle, speed, airborne) {
      if (!ctx || muted) return;
      engineOsc.frequency.value = 52 + throttle * 96;
      engineGain.gain.value = airborne || throttle > 0.03 ? 0.028 + throttle * 0.05 : 0;
      windGain.gain.value = airborne ? Math.min(0.06, speed / 1600) : 0;
    },
    ring() { tone(880, 0.35, "sine", 0.18, 1320); tone(1760, 0.5, "sine", 0.08); },
    drop() { tone(520, 0.4, "triangle", 0.18, 240); },
    touchdown() { tone(120, 0.3, "triangle", 0.22, 60); },
    damage() { tone(90, 0.45, "square", 0.16, 45); },
    fanfare() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.5, "triangle", 0.16), i * 140)); },
    stall() { tone(1400, 0.12, "square", 0.05); },
  };
}
