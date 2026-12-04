// Wordbrew — bootstrap.
// Builds the state, wires keyboard and buttons, runs the one-second clock,
// and honours ?shot= for deterministic screenshots.

import { createState, tick } from './state.js';
import { render } from './render.js';
import { makeHandlers, wireKeyboard } from './input.js';
import { applyShot } from './shots.js';
import { playWin } from './audio.js';

const root = document.getElementById('app');
const state = createState();
let won = false;

const rerender = () => render(state, root, makeHandlers(state, rerender));

const params = new URLSearchParams(window.location.search);
const isShot = applyShot(state, params);
wireKeyboard(state, rerender);
rerender();

// One-second clock. The timer only runs while a round is being played, and
// only one interval ever exists. In ?shot= mode the clock is frozen so a
// screenshot always shows the same numbers.
if (!isShot) setInterval(() => {
  if (state.phase === 'playing') {
    won = false; // a fresh round may earn its fanfare again
    const was = state.secondsLeft;
    tick(state);
    if (state.secondsLeft !== was || state.phase === 'over') rerender();
    return;
  }
  if (state.phase === 'over' && !won) {
    won = true;
    if (state.overReason === 'complete') playWin(state.muted);
    rerender();
  }
}, 1000);
