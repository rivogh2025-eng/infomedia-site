/* Captures d'écran pour la revue visuelle.
   Prérequis : le site tourne sur BASE_URL (par défaut http://localhost:3000).
   Usage : node tools/shot.mjs [all|home|pages|mobile] */
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { chromium } from './pw.mjs';

const base = (process.env.BASE_URL || 'http://localhost:3000').replace(/\/$/, '');
const here = path.dirname(fileURLToPath(import.meta.url));
const out = process.env.SHOT_DIR || path.join(here, 'shots');
mkdirSync(out, { recursive: true });

const mode = process.argv[2] || 'all';
const browser = await chromium.launch();

async function run(name, url, width, height, opts = {}) {
  const ctx = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: opts.dpr || 1,
    reducedMotion: 'reduce',
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.goto(base + url, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  if (opts.viewportOnly) {
    await page.screenshot({ path: path.join(out, name + '.png') });
  } else {
    await page.screenshot({ path: path.join(out, name + '.png'), fullPage: true });
  }
  if (opts.sections) {
    for (const [key, sel] of Object.entries(opts.sections)) {
      const el = page.locator(sel).first();
      if (await el.count() === 0) continue;
      await el.scrollIntoViewIfNeeded();
      await page.waitForTimeout(120);
      await el.screenshot({ path: path.join(out, name + '-' + key + '.png') });
    }
  }
  console.log(name, errors.length ? 'ERRORS: ' + errors.join(' | ') : 'ok');
  await ctx.close();
}

const homeSections = {
  hero: 'main > section:first-of-type',
  problems: 'main > section:nth-of-type(2)',
  beforeafter: 'main > section:nth-of-type(3)',
  offers: '#services',
  scope: 'main > section:nth-of-type(5)',
  steps: 'main > section:nth-of-type(6)',
  diagnostic: '#diagnostic',
  zone: 'main > section:nth-of-type(8)',
  faq: 'main > section:nth-of-type(11)',
  cta: 'main > section:last-of-type',
  footer: 'footer',
};

if (mode === 'all' || mode === 'home') {
  await run('home-desktop', '/', 1440, 900, { sections: homeSections });
  await run('home-hero-fold', '/', 1440, 900, { viewportOnly: true });
}

if (mode === 'all' || mode === 'pages') {
  await run('services-desktop', '/services', 1440, 900);
  await run('maintenance-desktop', '/maintenance-informatique', 1440, 900);
  await run('a-propos-desktop', '/a-propos', 1440, 900);
  await run('contact-desktop', '/contact', 1440, 900);
  await run('mentions-desktop', '/mentions-legales', 1440, 900);
  await run('404-desktop', '/page-introuvable', 1440, 900);
}

if (mode === 'all' || mode === 'mobile') {
  await run('home-mobile', '/', 390, 844, { dpr: 2, sections: { hero: 'main > section:first-of-type', diagnostic: '#diagnostic' } });
  await run('contact-mobile', '/contact', 390, 844, { dpr: 2 });
  await run('mentions-mobile', '/mentions-legales', 390, 844, { dpr: 2 });
  await run('home-mobile-fold', '/', 390, 844, { dpr: 2, viewportOnly: true });
}

await browser.close();
