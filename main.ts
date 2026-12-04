// Wordbrew — entrypoint for the make.fun Word Game bounty.
//
// Copies the static game and its screenshots into the output directory,
// then writes the dossier buildDossier produces from them.

import { copyFileSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, GAME_PATH_MAX_BYTES } from './vendor/makefun-game.ts';

// The repository root: the directory this file lives in.
const here = dirname(fileURLToPath(import.meta.url));

// Where the entry goes; MAKEFUN_OUTPUT_DIR stands in for /output outside the grader.
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** Copy a directory tree, files and subdirectories, creating the target as needed. */
function copyTree(from: string, to: string): void {
  mkdirSync(to, { recursive: true });
  for (const entry of readdirSync(from, { withFileTypes: true })) {
    const src = join(from, entry.name);
    const dst = join(to, entry.name);
    if (entry.isDirectory()) {
      copyTree(src, dst);
    } else if (entry.isFile()) {
      copyFileSync(src, dst);
    }
    // Anything else (a symlink, a special file) is left out: the dossier
    // refuses it anyway, and game/ holds plain files only.
  }
}

function main(): void {
  mkdirSync(outDir, { recursive: true });

  copyTree(join(here, 'game'), join(outDir, 'game'));

  const shotsOut = join(outDir, 'screenshots');
  mkdirSync(shotsOut, { recursive: true });
  const shotsIn = join(here, 'screenshots');
  if (existsSync(shotsIn)) {
    copyTree(shotsIn, shotsOut);
  }

  const caps = {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: GAME_PATH_MAX_BYTES,
  };

  try {
    const dossier = buildDossier(outDir, caps);
    writeFileSync(join(outDir, 'dossier.json'), dossier);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`dossier error${err.limit ? ` [${err.limit}]` : ''}: ${err.message}`);
      process.exit(1);
    }
    throw err;
  }
}

main();
