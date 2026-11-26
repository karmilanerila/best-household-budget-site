// main.ts — hands the household budget site in.
//
// Copies app/ and screenshots/ from this repository into the output
// directory and writes /output/dossier.json with buildDossier from
// vendor/makefun-frontend.ts. Node 22 standard library only, no network,
// no dependencies. The output directory is MAKEFUN_OUTPUT_DIR outside the
// grader, /output inside it. Both runs write the same bytes.

import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const REPO_ROOT = dirname(fileURLToPath(import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function copyTreeInto(srcDir: string, destDir: string): void {
  // cpSync with dereference off: app/ holds plain files only, and a link
  // must never be smuggled into the output.
  cpSync(srcDir, destDir, { recursive: true, dereference: false });
}

function chmodTreeReadable(dir: string): void {
  // The grader reads the output as another user, so every file handed in
  // is made world-readable. Directories keep their modes.
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) chmodTreeReadable(path);
    else chmodSync(path, 0o644);
  }
}

function main(): void {
  mkdirSync(OUTPUT_DIR, { recursive: true });
  mkdirSync(join(OUTPUT_DIR, 'app'), { recursive: true });
  mkdirSync(join(OUTPUT_DIR, 'screenshots'), { recursive: true });

  if (!existsSync(join(REPO_ROOT, 'app', 'index.html'))) {
    throw new Error('app/index.html is missing from the repository');
  }

  copyTreeInto(join(REPO_ROOT, 'app'), join(OUTPUT_DIR, 'app'));
  copyTreeInto(join(REPO_ROOT, 'screenshots'), join(OUTPUT_DIR, 'screenshots'));
  chmodTreeReadable(join(OUTPUT_DIR, 'app'));
  chmodTreeReadable(join(OUTPUT_DIR, 'screenshots'));

  const dossier = buildDossier(OUTPUT_DIR, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
    app_path_max_bytes: 1000,
  });
  const dossierPath = join(OUTPUT_DIR, 'dossier.json');
  writeFileSync(dossierPath, dossier);
  chmodSync(dossierPath, 0o644);
}

main();
