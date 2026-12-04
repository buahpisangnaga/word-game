// Wordbrew — input.
// Mouse clicks are wired in render.js. This file owns the keyboard:
// Enter brews, H asks for a hint, Escape clears the cauldron, Space starts.

import { brew, takeHint, clearSlots, toggleSlot, startGame } from './state.js';
import { playBrew, playFizzle, playClick } from './audio.js';

export function wireKeyboard(state, rerender) {
  document.addEventListener('keydown', (event) => {
    if (event.key === ' ' && state.phase !== 'playing') {
      event.preventDefault();
      startGame(state);
      playClick(state.muted);
      rerender();
      return;
    }
    if (state.phase !== 'playing') return;
    if (event.key === 'Enter') {
      const result = brew(state);
      if (result === 'brewed') playBrew(state.muted);
      else if (result === 'fizzle') playFizzle(state.muted);
      rerender();
    } else if (event.key === 'h' || event.key === 'H') {
      if (takeHint(state)) playClick(state.muted);
      rerender();
    } else if (event.key === 'Escape') {
      clearSlots(state);
      state.feedback = '';
      state.feedbackKind = '';
      rerender();
    }
  });
}

// Handlers passed to render(): each one acts, plays its sound, re-renders.
export function makeHandlers(state, rerender) {
  return {
    start() {
      startGame(state);
      playClick(state.muted);
      rerender();
    },
    pick(word) {
      if (toggleSlot(state, word)) playClick(state.muted);
      rerender();
    },
    removeSlot(i) {
      state.slots[i] = null;
      state.feedback = '';
      state.feedbackKind = '';
      playClick(state.muted);
      rerender();
    },
    brew() {
      const result = brew(state);
      if (result === 'brewed') playBrew(state.muted);
      else if (result === 'fizzle') playFizzle(state.muted);
      rerender();
    },
    hint() {
      if (takeHint(state)) playClick(state.muted);
      rerender();
    },
    clear() {
      clearSlots(state);
      state.feedback = '';
      state.feedbackKind = '';
      playClick(state.muted);
      rerender();
    },
  };
}
