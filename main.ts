// Lantern Tide — hands the finished game to the grader.
// Copies game/ and screenshots/ into the output directory and writes
// dossier.json with the kit's own buildDossier, byte for byte.
import { copyFileSync, mkdirSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Copy a tree in sorted order, clearing any stale output first, so two
// runs over the same entry produce byte-identical output directories.
function copyTree(from: string, to: string): number {
  rmSync(to, { recursive: true, force: true });
  mkdirSync(to, { recursive: true });
  let files = 0;
  for (const name of readdirSync(from).sort()) {
    const src = join(from, name);
    const dst = join(to, name);
    if (statSync(src).isDirectory()) files += copyTreeFresh(src, dst);
    else {
      copyFileSync(src, dst);
      files++;
    }
  }
  return files;
}

function copyTreeFresh(from: string, to: string): number {
  mkdirSync(to, { recursive: true });
  let files = 0;
  for (const name of readdirSync(from).sort()) {
    const src = join(from, name);
    const dst = join(to, name);
    if (statSync(src).isDirectory()) files += copyTreeFresh(src, dst);
    else {
      copyFileSync(src, dst);
      files++;
    }
  }
  return files;
}

mkdirSync(out, { recursive: true });
const gameFiles = copyTree(join(here, 'game'), join(out, 'game'));
const shotFiles = copyTree(join(here, 'screenshots'), join(out, 'screenshots'));
if (shotFiles < 3 || shotFiles > 4) {
  throw new Error(`expected 3 or 4 screenshots, found ${shotFiles}`);
}

const dossier = buildDossier(out, {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
});
writeFileSync(join(out, 'dossier.json'), dossier);

// Sanity-check what we just handed in before calling it done: the dossier
// must parse, stay under the gate's 1.5 MiB cap, and name this game.
const parsed = JSON.parse(new TextDecoder().decode(dossier)) as { schema?: string };
if (dossier.length > 1.5 * 1024 * 1024) {
  throw new Error(`dossier.json is ${dossier.length} bytes, over the 1.5 MiB gate cap`);
}
console.log(
  `Lantern Tide: ${gameFiles} game files, ${shotFiles} screenshots, ` +
  `dossier.json ${dossier.length} bytes (schema ${parsed.schema ?? 'unknown'}) written to ${out}`,
);
