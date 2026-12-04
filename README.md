# Wordbrew — Brew New Words from Old Ones

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/buahpisangnaga/word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/buahpisangnaga/word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A small, complete, original word game for the [make.fun](https://make.fun) bounty
**“Build a Word Game People Want to Play”**.

## The twist

This is not a guessing game. You are a word-brewer: drop **two pantry words**
into the cauldron and brew them together. If they fuse into a real compound
word — SUN + FLOWER = SUNFLOWER — you discover it and score. If they do not
fuse, the cauldron just fizzles. Discover all 20 compound words hidden in the
pantry before the 3:00 timer runs out. Each discovery scores 100 points times
your streak (up to x3); a fizzle breaks the streak. Stuck? A hint (−15 points)
reveals a clue for a word you have not found yet.

## How to play

- Click two pantry words to drop them in the cauldron, then click **BREW**
  (or press **Enter**).
- **H** asks for a hint, **Esc** clears the cauldron, **Space** starts a game.
- Words are never used up — the same pantry word can brew many compounds.

## Play it

No install, no network — just static files under `game/`:

```sh
node serve.ts   # then open http://localhost:8080
```

Or serve `game/` with any static HTTP server and open `index.html`.

## Files

- `game/` — the game itself: `index.html`, `styles.css`, and `src/`
  (`config.js` word data, `state.js` rules, `render.js` display,
  `input.js` mouse + keyboard, `audio.js` WebAudio bleeps,
  `shots.js` deterministic screenshot states, `main.js` bootstrap).
- `screenshots/` — 1-start (how-to), 2-play (mid-round), 3-end (finished round).
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json`.
- `vendor/makefun-game.ts` — the dossier library from the bounty kit, unchanged.

## License

MIT — see [LICENSE](LICENSE).
