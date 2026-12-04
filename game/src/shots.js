// Wordbrew — screenshot states.
// ?shot=start | play | end (with an optional &seed=) puts the game into a
// fixed, readable state so the maker's screenshots are deterministic: the
// same URL always shows the same screen. Real players never see these
// states unless they open the URL with ?shot=.
//
//   start — the how-to screen, rules and controls on show.
//   play  — mid-round: 4 compounds found, SUN + FLOWER in the cauldron,
//           2:13 on the clock, a streak going, feedback visible.
//   end   — the end screen after a finished round.

import { TARGETS } from './config.js';

function demoFound() {
  return new Set(['SUNFLOWER', 'RAINBOW', 'BUTTERFLY', 'FIREFLY']);
}

export function applyShot(state, params) {
  const shot = params.get('shot');
  if (!shot) return false;
  if (shot === 'start') {
    state.phase = 'howto';
    return true;
  }
  if (shot === 'play') {
    state.phase = 'playing';
    state.secondsLeft = 133; // 2:13
    state.score = 700;
    state.streak = 2;
    state.found = demoFound();
    state.slots = ['SUN', 'FLOWER'];
    state.feedback = 'Brewed FIREFLY! +200 points (streak x2)';
    state.feedbackKind = 'good';
    return true;
  }
  if (shot === 'end') {
    state.phase = 'over';
    state.overReason = 'complete';
    state.secondsLeft = 47;
    state.score = 4200;
    state.streak = 3;
    state.found = new Set(TARGETS.map(([, , word]) => word));
    return true;
  }
  return false;
}
