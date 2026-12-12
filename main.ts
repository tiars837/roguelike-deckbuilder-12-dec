// Ashfall Ledger hand-in: copy game/ and screenshots/ to the output
// directory and write dossier.json with the kit's buildDossier, byte for
// byte as the scorer rebuilds it. MAKEFUN_OUTPUT_DIR stands in for /output
// outside the grader.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

mkdirSync(outDir, { recursive: true });
// Clear only the contents: /output may be a mounted volume, and removing
// the mount point itself would fail.
for (const entry of readdirSync(outDir)) {
  rmSync(join(outDir, entry), { recursive: true, force: true });
}

for (const part of ['game', 'screenshots']) {
  const from = join(repoRoot, part);
  if (!existsSync(from)) throw new Error(`missing ${part}/ beside main.ts`);
  cpSync(from, join(outDir, part), { recursive: true });
}

writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
}));

console.log(`Ashfall Ledger handed in to ${outDir}`);
