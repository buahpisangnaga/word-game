// Wordbrew — game state.
// One small state machine: 'howto' -> 'playing' -> 'over'. All rules live here;
// rendering only reads this state, and input only calls its methods.

import {
  PANTRY, TARGETS, FUSION, GAME_SECONDS, BASE_POINTS, STREAK_CAP, HINT_COST,
} from './config.js';

export const PHASES = ['howto', 'playing', 'over'];

export function createState() {
  return {
    phase: 'howto',
    secondsLeft: GAME_SECONDS,
    score: 0,
    streak: 0,               // consecutive successful brews
    found: new Set(),        // compound words discovered, e.g. 'SUNFLOWER'
    slots: [null, null],     // the two pantry words in the cauldron
    used: new Set(),         // pantry words currently sitting in the cauldron
    hint: null,              // { word, clue } of the current hint, or null
    feedback: '',            // one-line message under the cauldron
    feedbackKind: '',        // 'good' | 'bad' | 'info'
    muted: false,
    overReason: '',          // 'time' | 'complete'
  };
}

// --- pantry ---------------------------------------------------------------

export function pantryWords(state) {
  // Every pantry word is always available, even after it brewed something:
  // words are ingredients, not consumed. A word already in a slot is marked.
  return PANTRY.map((word) => ({
    word,
    inCauldron: state.slots.includes(word),
  }));
}

export function undiscovered(state) {
  return TARGETS.filter(([, , word]) => !state.found.has(word));
}

// --- cauldron -------------------------------------------------------------

export function toggleSlot(state, word) {
  if (state.phase !== 'playing') return false;
  const at = state.slots.indexOf(word);
  if (at >= 0) {
    state.slots[at] = null;
    state.feedback = '';
    state.feedbackKind = '';
    return true;
  }
  const free = state.slots.indexOf(null);
  if (free < 0) return false;
  state.slots[free] = word;
  state.feedback = '';
  state.feedbackKind = '';
  return true;
}

export function clearSlots(state) {
  state.slots = [null, null];
}

// --- brewing --------------------------------------------------------------

// Returns 'brewed' | 'already' | 'fizzle'. A fizzle costs no points but
// breaks the streak, so guessing wildly is a bad strategy.
export function brew(state) {
  if (state.phase !== 'playing') return null;
  const [a, b] = state.slots;
  if (!a || !b) {
    state.feedback = 'Drop two words into the cauldron first.';
    state.feedbackKind = 'info';
    return 'empty';
  }
  const hit = FUSION.get(`${a}+${b}`);
  if (!hit) {
    state.streak = 0;
    state.feedback = `${a} + ${b} fizzles — that is not a real word. Try another pair.`;
    state.feedbackKind = 'bad';
    clearSlots(state);
    return 'fizzle';
  }
  if (state.found.has(hit.word)) {
    state.feedback = `${hit.word} is already in your collection.`;
    state.feedbackKind = 'info';
    clearSlots(state);
    return 'already';
  }
  state.found.add(hit.word);
  state.streak = Math.min(state.streak + 1, STREAK_CAP);
  const earned = BASE_POINTS * state.streak;
  state.score += earned;
  state.feedback = `Brewed ${hit.word}! +${earned} points${state.streak > 1 ? ` (streak x${state.streak})` : ''}`;
  state.feedbackKind = 'good';
  state.hint = null;
  clearSlots(state);
  if (state.found.size === TARGETS.length) {
    state.phase = 'over';
    state.overReason = 'complete';
  }
  return 'brewed';
}

// --- hints ----------------------------------------------------------------

export function takeHint(state) {
  if (state.phase !== 'playing') return null;
  const rest = undiscovered(state);
  if (rest.length === 0) return null;
  if (state.score < HINT_COST && state.found.size === 0) {
    state.feedback = `A hint costs ${HINT_COST} points — brew a word first.`;
    state.feedbackKind = 'info';
    return null;
  }
  state.score = Math.max(0, state.score - HINT_COST);
  const pick = rest[Math.floor(Math.random() * rest.length)];
  state.hint = { word: pick[2], clue: pick[3], first: pick[0], second: pick[1] };
  state.feedback = `Hint: ${pick[3]} It starts with ${pick[0]}.`;
  state.feedbackKind = 'info';
  return state.hint;
}

// --- clock ----------------------------------------------------------------

export function tick(state) {
  if (state.phase !== 'playing') return;
  state.secondsLeft -= 1;
  if (state.secondsLeft <= 0) {
    state.secondsLeft = 0;
    state.phase = 'over';
    state.overReason = 'time';
  }
}

export function startGame(state) {
  const fresh = createState();
  fresh.phase = 'playing';
  Object.assign(state, fresh);
}

export function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}
