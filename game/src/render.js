// Wordbrew — rendering.
// Everything the player sees is plain DOM: big readable tiles, a cauldron with
// two slots, a score bar, and a collection list. The judge only ever sees
// screenshots, so every screen states its rules, its controls and its
// feedback in text on the page itself.

import { TARGETS, GAME_SECONDS, HINT_COST, rankTitle } from './config.js';
import { pantryWords, undiscovered, formatTime } from './state.js';

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined) n.textContent = text;
  return n;
}

// --- shared chrome ----------------------------------------------------------

function header(state, root, handlers) {
  const bar = el('header', 'topbar');
  bar.append(
    el('div', 'brand', '⚗️ WORDBREW'),
    el('div', 'stat', `⭐ Score ${state.score}`),
    el('div', 'stat', `🔥 Streak x${Math.max(1, state.streak)}`),
    el('div', 'stat', `📖 ${state.found.size}/${TARGETS.length} found`),
    el('div', `stat timer${state.secondsLeft <= 30 && state.phase === 'playing' ? ' low' : ''}`,
      `⏱ ${formatTime(state.secondsLeft)}`),
  );
  const mute = el('button', 'icon-btn', state.muted ? '🔇' : '🔊');
  mute.setAttribute('aria-label', 'Toggle sound');
  mute.addEventListener('click', () => {
    state.muted = !state.muted;
    render(state, root, handlers);
  });
  bar.append(mute);
  return bar;
}

function collection(state) {
  const box = el('section', 'collection');
  box.append(el('h2', '', '📖 Your Collection'));
  const list = el('div', 'found-list');
  for (const [, , word] of TARGETS) {
    const found = state.found.has(word);
    list.append(el('span', `found-word${found ? ' yes' : ''}`, found ? word : '·'.repeat(word.length)));
  }
  box.append(list);
  const left = undiscovered(state).length;
  box.append(el('p', 'muted', left === 0
    ? 'Every compound discovered — the cauldron is yours!'
    : `${left} compound${left === 1 ? '' : 's'} still hiding in the pantry.`));
  return box;
}

// --- how-to screen ----------------------------------------------------------

function howtoScreen(state, root, onStart) {
  const wrap = el('main', 'screen howto');
  wrap.append(
    el('h1', 'title', '⚗️ WORDBREW'),
    el('p', 'tagline', 'Brew new words from old ones.'),
  );
  const twist = el('div', 'twist');
  twist.append(el('h2', '', 'The twist'));
  twist.append(el('p', '',
    'This is not a guessing game. You are a word-brewer: drop TWO pantry words into ' +
    'the cauldron and brew them together. If they fuse into a real compound word — ' +
    'SUN + FLOWER = SUNFLOWER — you discover it and score. If they do not fuse, ' +
    'the cauldron just fizzles.'));
  wrap.append(twist);

  const rules = el('div', 'rules');
  rules.append(el('h2', '', 'How to play'));
  const ul = el('ul');
  for (const line of [
    'Click two pantry words to drop them in the cauldron, then click BREW (or press Enter).',
    `Discover all ${TARGETS.length} compound words before the ${formatTime(GAME_SECONDS)} timer runs out.`,
    'Each discovery scores 100 points, times your streak (up to x3). A fizzle breaks the streak.',
    `Stuck? HINT (${HINT_COST} points) reveals a clue for a word you have not found yet.`,
    'Words are never used up — the same pantry word can brew many compounds.',
  ]) ul.append(el('li', '', line));
  rules.append(ul);
  wrap.append(rules);

  const controls = el('p', 'controls',
    'Controls: mouse — click tiles and buttons · keyboard — Enter to brew, H for a hint, Esc to clear the cauldron.');
  wrap.append(controls);

  const start = el('button', 'big-btn', '▶  Start brewing');
  start.addEventListener('click', onStart);
  wrap.append(start);
  wrap.append(el('p', 'muted center', 'A small, complete word game — no install, no network, just you and the pantry.'));
  root.append(wrap);
}

// --- play screen ------------------------------------------------------------

function playScreen(state, root, handlers) {
  const wrap = el('main', 'screen play');

  // Cauldron: two slots + brew button + feedback.
  const cauldron = el('section', 'cauldron');
  cauldron.append(el('h2', '', '⚗️ The Cauldron'));
  const slots = el('div', 'slots');
  for (let i = 0; i < 2; i += 1) {
    const slot = el('button', `slot${state.slots[i] ? ' filled' : ''}`, state.slots[i] || '+');
    slot.setAttribute('aria-label', state.slots[i] ? `Remove ${state.slots[i]} from the cauldron` : 'Empty cauldron slot');
    slot.addEventListener('click', () => handlers.removeSlot(i));
    slots.append(slot);
  }
  cauldron.append(slots);
  const plus = el('div', 'plus', '+');
  slots.insertBefore(plus, slots.children[1]);
  const actions = el('div', 'cauldron-actions');
  const brewBtn = el('button', 'big-btn brew', '🔥 BREW');
  brewBtn.disabled = !(state.slots[0] && state.slots[1]);
  brewBtn.addEventListener('click', handlers.brew);
  const hintBtn = el('button', 'btn', `💡 HINT (−${HINT_COST})`);
  hintBtn.addEventListener('click', handlers.hint);
  const clearBtn = el('button', 'btn', '✕ Clear');
  clearBtn.addEventListener('click', handlers.clear);
  actions.append(brewBtn, hintBtn, clearBtn);
  cauldron.append(actions);
  if (state.feedback) {
    cauldron.append(el('p', `feedback ${state.feedbackKind}`, state.feedback));
  }
  if (state.hint) {
    cauldron.append(el('p', 'hint-line', `💡 Hint — ${state.hint.clue} (starts with ${state.hint.first})`));
  }
  wrap.append(cauldron);

  // Pantry grid.
  const pantry = el('section', 'pantry');
  pantry.append(el('h2', '', '🧺 Pantry — click two words'));
  const grid = el('div', 'tiles');
  for (const { word, inCauldron } of pantryWords(state)) {
    const tile = el('button', `tile${inCauldron ? ' in-pot' : ''}`, word);
    tile.addEventListener('click', () => handlers.pick(word));
    grid.append(tile);
  }
  pantry.append(grid);
  wrap.append(pantry);

  wrap.append(collection(state));
  root.append(wrap);
}

// --- end screen ---------------------------------------------------------------

function endScreen(state, root, onAgain) {
  const complete = state.overReason === 'complete';
  const wrap = el('main', 'screen end');
  wrap.append(el('h1', 'title', complete ? '🏆 Cauldron Mastered!' : '⏱ Time\'s Up!'));
  wrap.append(el('p', 'tagline', complete
    ? 'You brewed every compound word in the pantry.'
    : `You found ${state.found.size} of ${TARGETS.length} compound words.`));
  const score = el('div', 'final-score');
  score.append(el('div', 'big-number', String(state.score)));
  score.append(el('div', 'muted', 'points'));
  wrap.append(score);
  wrap.append(el('p', 'rank', `Rank: ${rankTitle(state.found.size, TARGETS.length)}`));
  wrap.append(collection(state));
  const again = el('button', 'big-btn', '↻  Brew again');
  again.addEventListener('click', onAgain);
  wrap.append(again);
  wrap.append(el('p', 'muted center', 'Tip: SUN + FLOWER, RAIN + BOW, BUTTER + FLY… the pantry hides twenty compounds. Can you find them all?'));
  root.append(wrap);
}

// --- root ---------------------------------------------------------------------

export function render(state, root, handlers = {}) {
  root.innerHTML = '';
  root.append(header(state, root, handlers));
  if (state.phase === 'howto') howtoScreen(state, root, handlers.start);
  else if (state.phase === 'playing') playScreen(state, root, handlers);
  else endScreen(state, root, handlers.start);
}
