// Lari dari Meja Makan — the hand-in program for turkey-run-game-01.
// Node 22, standard library only. It takes the finished game in game/
// and the screenshots in screenshots/ beside this file, copies them
// into the grader's output directory, and writes the dossier there with
// the vendored make.fun library so the judge can read the entry.
//
// Run it locally the same way the grader does, with MAKEFUN_OUTPUT_DIR
// standing in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

// The caps match the scorer's own: four screenshots at most, each under
// 256 KiB, and the game under its file-count and size limits, so a
// dossier written here is one the gate accepts. The dossier is written
// twice-checked: buildDossier throws on a bad tree, and the file must
// exist afterwards, so a silent empty hand-in is impossible.
const dossierPath = join(outputDir, 'dossier.json');
writeFileSync(
  dossierPath,
  buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }),
);
if (!existsSync(dossierPath)) throw new Error('dossier.json was not written');
