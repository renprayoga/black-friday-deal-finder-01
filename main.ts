// DealVerdict — the program that hands the site in for
// black-friday-deal-finder-01 (Node 22, standard library only).
//
// It copies app/ and screenshots/ from beside this file into the output
// directory and writes /output/dossier.json with buildDossier from the
// vendored make.fun library, exactly as the scorer expects: the dossier
// must be byte for byte what that library writes from those files.
//
// Before it writes anything it checks the handover is complete — the site
// entry point, the deal data, and at least 3 screenshots under the scorer's
// 256 KiB cap — so a half-built entry fails loudly here instead of
// silently at grading. Outside the grader's container, MAKEFUN_OUTPUT_DIR
// stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const appDir = join(here, 'app');
const shotsDir = join(here, 'screenshots');

function fail(message) {
  throw new Error(`DealVerdict handover refused: ${message}`);
}

// The site must be shippable: an entry point and the deals it shows.
if (!existsSync(join(appDir, 'index.html'))) fail('app/index.html is missing');
if (!existsSync(join(appDir, 'data.js'))) fail('app/data.js is missing');

// The judge reads the screenshots, so they must exist and fit the cap:
// 3 or 4 images, each a whole file of at most 256 KiB.
if (!existsSync(shotsDir)) fail('screenshots/ is missing');
const shots = readdirSync(shotsDir)
  .filter((name) => !name.startsWith('.'))
  .filter((name) => statSync(join(shotsDir, name)).isFile());
if (shots.length < 3 || shots.length > 4) fail(`expected 3 or 4 screenshots, found ${shots.length}`);
for (const name of shots) {
  if (statSync(join(shotsDir, name)).size > 262144) fail(`screenshot ${name} is over the 256 KiB cap`);
}

mkdirSync(out, { recursive: true });
cpSync(appDir, join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
cpSync(shotsDir, join(out, 'screenshots'), { recursive: true });

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes
// the bytes; the others refuse an entry the scorer would refuse.
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);

console.log(`DealVerdict handed in: ${shots.length} screenshots, dossier.json written to ${out}`);
