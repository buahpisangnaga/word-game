// Wordbrew — sounds.
// Tiny WebAudio bleeps, generated in code: no sound files, no network.
// Everything is guarded so the game works fine with sound off or blocked.

let ctx = null;

function audioCtx() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch {
    return null;
  }
  return ctx;
}

function tone(freq, when, dur, type = 'sine', vol = 0.12) {
  const ac = audioCtx();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, ac.currentTime + when);
    gain.gain.linearRampToValueAtTime(vol, ac.currentTime + when + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + when + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(ac.currentTime + when);
    osc.stop(ac.currentTime + when + dur + 0.05);
  } catch {
    // Sound is garnish; a failure here must never break the game.
  }
}

// A rising three-note chime for a successful brew.
export function playBrew(muted) {
  if (muted) return;
  tone(523.25, 0, 0.18);
  tone(659.25, 0.09, 0.18);
  tone(783.99, 0.18, 0.3);
}

// A low buzz for a fizzle.
export function playFizzle(muted) {
  if (muted) return;
  tone(160, 0, 0.25, 'sawtooth', 0.06);
  tone(110, 0.08, 0.3, 'sawtooth', 0.06);
}

// A soft click for picking a word.
export function playClick(muted) {
  if (muted) return;
  tone(880, 0, 0.06, 'triangle', 0.05);
}

// A little fanfare for finishing the whole collection.
export function playWin(muted) {
  if (muted) return;
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, i * 0.12, 0.3));
}
