/* Génère l'image de partage (Open Graph) 1200×630 : public/og-image.png
   Usage : node tools/og.mjs */
import { mkdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import { chromium } from './pw.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const site = path.resolve(here, '..');
const outDir = path.join(site, 'public');
mkdirSync(outDir, { recursive: true });

const browser = await chromium.launch({ args: ['--force-color-profile=srgb', '--hide-scrollbars'] });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
await page.goto(pathToFileURL(path.join(here, 'og.html')).href, { waitUntil: 'load' });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(250);
await page.screenshot({ path: path.join(outDir, 'og-image.png'), type: 'png' });
await browser.close();
console.log('public/og-image.png écrit' + (errors.length ? ' · erreurs : ' + errors.join(' | ') : ''));
