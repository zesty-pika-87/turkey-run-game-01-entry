// Lari dari Meja Makan — tiny WebAudio sound effects, no audio files.
// Every sound is a short oscillator blip shaped in code, created lazily
// on the first player gesture so browsers never block the page load.
export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = AC ? new AC() : null;
    } catch (e) { ctx = null; }
    return ctx;
  }

  function blip(freqA, freqB, dur, type, vol) {
    if (muted) return;
    const c = ensure();
    if (!c) return;
    try {
      if (c.state === 'suspended') void c.resume();
      const t0 = c.currentTime;
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = type || 'square';
      o.frequency.setValueAtTime(freqA, t0);
      o.frequency.exponentialRampToValueAtTime(Math.max(30, freqB), t0 + dur);
      g.gain.setValueAtTime(vol || 0.12, t0);
      g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      o.connect(g).connect(c.destination);
      o.start(t0);
      o.stop(t0 + dur + 0.02);
    } catch (e) { /* sound is garnish; a failure must never stop the game */ }
  }

  return {
    unlock() { ensure(); },
    jump() { blip(280, 620, 0.16, 'square', 0.10); },
    corn() { blip(880, 1320, 0.12, 'sine', 0.12); },
    gobble() { blip(320, 180, 0.14, 'sawtooth', 0.08); blip(240, 140, 0.12, 'sawtooth', 0.06); },
    spotted() { blip(520, 940, 0.22, 'square', 0.14); },
    hurt() { blip(220, 60, 0.3, 'sawtooth', 0.16); },
    caught() { blip(300, 50, 0.7, 'sawtooth', 0.18); },
    escaped() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => blip(f, f, 0.18, 'triangle', 0.13), i * 130)); },
    toggleMute() { muted = !muted; return muted; },
  };
}
