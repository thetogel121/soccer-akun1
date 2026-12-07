// DERBY DAY — entry builder for the soccer bounty.
//
// Copies the static game (game/) and its screenshots (screenshots/) into the
// output directory, then writes dossier.json through the vendored kit helper
// buildDossier. Running it twice produces byte-identical output.
//
// Two grader lessons are baked in:
//  * The output directory itself is never removed. In the grader it is a
//    root-owned mount point (/output); deleting it fails with EPERM and the
//    whole entry is rejected, so we only ever write into it.
//  * Paths resolve from this file / MAKEFUN_BOT_DIR, never from the process
//    working directory, because the grader runs with cwd=/ and a read-only
//    repository.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const repoDir = process.env.MAKEFUN_BOT_DIR
  ? resolve(process.env.MAKEFUN_BOT_DIR)
  : fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoDir, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoDir, 'screenshots'))) {
  cpSync(join(repoDir, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

// The scorer's caps: dossier source text, screenshot count/size, game tree size.
const dossierCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, dossierCaps));
console.log('DERBY DAY dossier written to', join(outputDir, 'dossier.json'));
