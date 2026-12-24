/* Charge Playwright depuis les node_modules locaux, sinon depuis l'installation globale npm. */
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import path from 'node:path';

function tryLoad(req) {
  try { return req('playwright'); } catch { return null; }
}

let pw = tryLoad(createRequire(import.meta.url));
if (!pw) {
  const roots = [];
  if (process.env.PLAYWRIGHT_NODE_MODULES) roots.push(process.env.PLAYWRIGHT_NODE_MODULES);
  try { roots.push(execSync('npm root -g', { encoding: 'utf8' }).trim()); } catch { /* npm absent */ }
  for (const root of roots) {
    if (!root) continue;
    pw = tryLoad(createRequire(path.join(root, 'noop.js')));
    if (pw) break;
  }
}
if (!pw) {
  console.error('Playwright est introuvable. Installe-le une fois pour toutes :\n  npm i -g playwright\n  npx playwright install chromium');
  process.exit(1);
}

export const chromium = pw.chromium;
