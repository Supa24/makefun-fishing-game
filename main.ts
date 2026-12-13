// Tide Lanterns — Estuary Angler: entrypoint that hands the game to the grader.
// It stages the playable files and their screenshots in the output folder,
// then asks the vendored dossier builder to describe exactly what was staged.
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const destination = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

// The fishing bounty gate, expressed in the units buildDossier expects.
const gate = {
  text_max_bytes: 160 * 1024,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function stage(folder: string): void {
  cpSync(join(here, folder), join(destination, folder), { recursive: true, force: true });
}

try {
  mkdirSync(destination, { recursive: true });
  stage('game');
  stage('screenshots');
  const dossier = buildDossier(destination, gate);
  writeFileSync(join(destination, 'dossier.json'), dossier);
  console.log(`Tide Lanterns — Estuary Angler: dossier.json written (${dossier.length} bytes) to ${destination}`);
} catch (problem) {
  console.error(`Tide Lanterns — Estuary Angler: could not build dossier: ${problem instanceof Error ? problem.message : String(problem)}`);
  process.exitCode = 1;
}
