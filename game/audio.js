// Dawnreef Ember — True North: WebAudio synth effects, no audio files.
export function createAudio() {
  let ctx = null;
  let master = null;

  function unlock() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.16;
    master.connect(ctx.destination);
  }

  function tone(freqStart, freqEnd, ms, type, gain) {
    if (!ctx || !master) return;
    const t = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqEnd), t + ms / 1000);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + ms / 1000);
    osc.connect(g);
    g.connect(master);
    osc.start(t);
    osc.stop(t + ms / 1000 + 0.02);
  }

  return {
    unlock,
    eat(combo) {
      tone(520 + combo * 60, 980 + combo * 60, 120, 'sine', 0.5);
    },
    diveEat() {
      tone(880, 1560, 140, 'triangle', 0.5);
    },
    dash() {
      tone(300, 90, 180, 'sawtooth', 0.22);
    },
    hurt() {
      tone(180, 55, 320, 'square', 0.4);
    },
    wave() {
      tone(392, 392, 110, 'triangle', 0.4);
      setTimeout(() => tone(523, 523, 110, 'triangle', 0.4), 110);
      setTimeout(() => tone(659, 784, 180, 'triangle', 0.4), 220);
    },
    over() {
      tone(330, 82, 700, 'sawtooth', 0.3);
    },
  };
}
