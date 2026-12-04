// Wordbrew — word data.
// The twist: you do not guess a hidden word. You FUSE two pantry words in the
// cauldron to brew a real compound word (SUN + FLOWER = SUNFLOWER). Every
// target below is a genuine English compound word built from two pantry words.

// Pantry words the player starts with. Every target uses exactly two of these.
export const PANTRY = [
  'SUN', 'FLOWER', 'RAIN', 'BOW', 'BUTTER', 'FLY',
  'FIRE', 'MOON', 'LIGHT', 'STAR', 'FISH', 'SEA',
  'SHELL', 'SNOW', 'MAN', 'CUP', 'CAKE', 'PAN',
  'SHINE', 'DROP', 'FLAKE', 'WORK',
];

// Targets: [first word, second word, compound, clue shown by the HINT button].
// All 20 are real compound words. Several pantry words are reused, so the
// player must think about which pairing is real and which only sounds right
// (SUN + CAKE is not a word; FIRE + SHELL is not a word).
export const TARGETS = [
  ['SUN', 'FLOWER', 'SUNFLOWER', 'It turns its face to follow the sun.'],
  ['RAIN', 'BOW', 'RAINBOW', 'Colour arched across the sky after rain.'],
  ['BUTTER', 'FLY', 'BUTTERFLY', 'A fluttering insect with painted wings.'],
  ['FIRE', 'FLY', 'FIREFLY', 'A beetle that carries its own lantern.'],
  ['MOON', 'LIGHT', 'MOONLIGHT', 'The night sun\'s silver glow.'],
  ['STAR', 'FISH', 'STARFISH', 'A five-armed creature of the rock pools.'],
  ['SEA', 'SHELL', 'SEASHELL', 'A beachcomber\'s souvenir.'],
  ['SNOW', 'MAN', 'SNOWMAN', 'Built in winter, melts in spring.'],
  ['CUP', 'CAKE', 'CUPCAKE', 'A tiny cake with frosting on top.'],
  ['PAN', 'CAKE', 'PANCAKE', 'Flat, golden, and best with syrup.'],
  ['SUN', 'SHINE', 'SUNSHINE', 'What a clear summer day is full of.'],
  ['RAIN', 'DROP', 'RAINDROP', 'One bead of falling rain.'],
  ['SNOW', 'FLAKE', 'SNOWFLAKE', 'No two of these are alike.'],
  ['FIRE', 'WORK', 'FIREWORK', 'It bursts in colours over the night sky.'],
  ['SUN', 'FISH', 'SUNFISH', 'A flat round fish that basks at the surface.'],
  ['STAR', 'LIGHT', 'STARLIGHT', 'The faint glow of distant suns.'],
  ['SEA', 'MAN', 'SEAMAN', 'A sailor of the old songs.'],
  ['MOON', 'SHINE', 'MOONSHINE', 'Light from the moon — or a smuggler\'s brew.'],
  ['FIRE', 'MAN', 'FIREMAN', 'They run toward the smoke, not away.'],
  ['BUTTER', 'CUP', 'BUTTERCUP', 'A small yellow flower of the meadow.'],
];

// Look-up: "FIRST+SECOND" -> target row. Order does not matter: FLY + FIRE
// brews FIREFLY just as FIRE + FLY does.
export const FUSION = new Map();
for (const [a, b, word, clue] of TARGETS) {
  FUSION.set(`${a}+${b}`, { word, clue });
  FUSION.set(`${b}+${a}`, { word, clue });
}

// Scoring and timing.
export const GAME_SECONDS = 180;          // 3:00 on the clock
export const BASE_POINTS = 100;           // per discovery, before streak
export const STREAK_CAP = 3;              // streak multiplier tops out at x3
export const HINT_COST = 15;              // points a hint costs
export const WRONG_POINTS = 0;            // a fizzle costs no points, only the streak

// Rank titles shown on the end screen.
export function rankTitle(found, total) {
  const ratio = found / total;
  if (ratio >= 1) return 'Master Brewer';
  if (ratio >= 0.75) return 'Head Alchemist';
  if (ratio >= 0.5) return 'Journeyman Brewer';
  if (ratio >= 0.25) return 'Apprentice Brewer';
  return 'First-Time Stirrer';
}
