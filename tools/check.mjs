/* Vérifications d'intégration (Playwright).
   Prérequis : le site tourne sur BASE_URL (par défaut http://localhost:3000).
   Usage : npm run dev (ou npm run start) dans un terminal, puis npm run check. */
import { chromium } from './pw.mjs';

const base = (process.env.BASE_URL || 'http://localhost:3000').replace(/\/$/, '');
let pass = 0;
let fail = 0;

function ok(name, condition, detail = '') {
  if (condition) {
    pass++;
    console.log('  PASS  ' + name);
  } else {
    fail++;
    console.log('  FAIL  ' + name + (detail ? ' — ' + detail : ''));
  }
}

try {
  const response = await fetch(base, { redirect: 'manual' });
  if (response.status >= 500) throw new Error('status ' + response.status);
} catch {
  console.error(`Serveur introuvable sur ${base}. Lance \`npm run dev\` ou \`npm run start\` d'abord.`);
  process.exit(1);
}

const browser = await chromium.launch();

async function makePage(viewport = { width: 1440, height: 900 }) {
  const context = await browser.newContext({ viewport, reducedMotion: 'reduce' });
  if (viewport.width > 500) {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: base });
  }
  const page = await context.newPage();
  const errors = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  return { context, page, errors };
}

const routes = [
  '/',
  '/services',
  '/maintenance-informatique',
  '/a-propos',
  '/contact',
  '/mentions-legales',
  '/page-introuvable',
];

console.log('\nRoutes');
{
  const { context, page, errors } = await makePage();
  for (const route of routes) {
    errors.length = 0;
    const response = await page.goto(base + route, { waitUntil: 'networkidle' });
    await page.waitForTimeout(250);
    const info = await page.evaluate(() => ({
      title: document.title,
      h1: document.querySelectorAll('h1').length,
      overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
      main: !!document.querySelector('main'),
      robots: document.querySelector('meta[name="robots"]')?.getAttribute('content') ?? '',
    }));
    const expected = route === '/page-introuvable' ? 404 : 200;
    ok(`${route} répond ${expected}`, response?.status() === expected, 'status ' + response?.status());
    ok(`${route} a un titre`, info.title.length > 5, info.title);
    ok(`${route} a un h1`, info.h1 >= 1, 'h1=' + info.h1);
    ok(`${route} sans débordement horizontal`, !info.overflow);
    // Un statut 404 est attendu pour la page introuvable : le navigateur le journalise.
    const unexpected = route === '/page-introuvable'
      ? errors.filter((text) => !text.includes('status of 404'))
      : errors;
    ok(`${route} sans erreur console`, unexpected.length === 0, unexpected.join(' | '));
    if (
      route === '/mentions-legales'
    ) {
      ok('mentions légales en noindex', info.robots.includes('noindex'));
      const legalText = await page.locator('main').innerText();
      ok(
        'mentions légales : NIF, STAT et RCS',
        legalText.includes('002946') && legalText.includes('85492/13/2017/0/00627') && legalText.includes('2020/A/0046'),
      );
      ok('mentions légales : plus de [À compléter]', !legalText.includes('[À compléter]'));
      const copyIds = page.getByRole('button', { name: /Copier les identifiants/ }).first();
      await copyIds.scrollIntoViewIfNeeded();
      await copyIds.click();
      await page.getByRole('status').filter({ hasText: 'Identifiants copiés' }).waitFor({ state: 'visible' });
      const copiedIds = await page.evaluate(() => navigator.clipboard.readText().catch(() => ''));
      ok(
        'mentions légales : copie des identifiants',
        copiedIds.includes('NIF : 002946') &&
          copiedIds.includes('STAT : 85492/13/2017/0/00627') &&
          copiedIds.includes('RCS : 2020/A/0046'),
        copiedIds,
      );
    }
    if (route === '/page-introuvable') ok('404 : message affiché', (await page.locator('h1').first().textContent())?.includes('n’existe pas'));
  }
  await context.close();
}

console.log('\nAccueil, SEO et données structurées');
{
  const { context, page, errors } = await makePage();
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(250);

  ok('titre de l’accueil', (await page.title()).includes('INFO-MEDIA iTech'));
  ok('h1 de l’accueil', (await page.locator('h1').first().textContent())?.includes('Votre informatique fonctionne'));
  ok('navigation principale : 5 liens', (await page.locator('nav[aria-label="Navigation principale"] a').count()) === 5);
  ok('lien actif sur Accueil', (await page.locator('nav[aria-label="Navigation principale"] a[aria-current="page"]').first().textContent())?.trim() === 'Accueil');
  ok('image Open Graph', (await page.locator('meta[property="og:image"]').getAttribute('content'))?.endsWith('/og-image.png'));
  ok('carte Twitter', (await page.locator('meta[name="twitter:card"]').getAttribute('content')) === 'summary_large_image');
  ok('lien canonique', (await page.locator('link[rel="canonical"]').getAttribute('href'))?.startsWith('http'));

  const jsonLd = await page.evaluate(() => {
    const node = document.querySelector('script[type="application/ld+json"]');
    if (!node) return null;
    try { return JSON.parse(node.textContent || '{}'); } catch { return null; }
  });
  const types = (jsonLd?.['@graph'] ?? []).map((item) => item['@type']);
  ok('JSON-LD valide', jsonLd !== null);
  ok('JSON-LD LocalBusiness', types.includes('LocalBusiness'));
  ok('JSON-LD FAQPage', types.includes('FAQPage'));
  const business = (jsonLd?.['@graph'] ?? []).find((item) => item['@type'] === 'LocalBusiness');
  ok('JSON-LD : NIF', business?.taxID === '002946', String(business?.taxID));
  const ids = (business?.identifier ?? []).map((item) => `${item.name}:${item.value}`);
  ok(
    'JSON-LD : STAT et RCS',
    ids.includes('STAT:85492/13/2017/0/00627') && ids.includes('RCS:2020/A/0046'),
    ids.join(', '),
  );
  const footerText = await page.locator('footer').innerText();
  ok(
    'pied de page : identifiants légaux',
    footerText.includes('NIF 002946') && footerText.includes('STAT 85492/13/2017/0/00627') && footerText.includes('RCS 2020/A/0046'),
  );

  for (const path of ['/og-image.png', '/sitemap.xml', '/robots.txt']) {
    const response = await fetch(base + path);
    ok(`${path} est servi`, response.ok, 'status ' + response.status);
  }

  ok('aucune erreur console (accueil)', errors.length === 0, errors.join(' | '));
  await context.close();
}

console.log('\nMenu mobile');
{
  const { context, page, errors } = await makePage({ width: 390, height: 844 });
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(250);
  const toggle = page.locator('button[aria-controls="mobile-menu"]');
  ok('bouton Menu visible', await toggle.isVisible());
  await toggle.click();
  await page.locator('#mobile-menu').waitFor({ state: 'visible' });
  ok('menu mobile ouvert', await page.locator('#mobile-menu').isVisible());
  ok('lien Accueil dans le menu', (await page.locator('#mobile-menu a[href="/"]').count()) > 0);
  ok('verrouillage du défilement', (await page.evaluate(() => document.body.style.overflow)) === 'hidden');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  ok('menu mobile sans débordement', !overflow);
  await page.keyboard.press('Escape');
  await page.locator('#mobile-menu').waitFor({ state: 'detached' });
  ok('menu mobile fermé par Échap', (await page.locator('#mobile-menu').count()) === 0);
  ok('aria-expanded remis à false', (await toggle.getAttribute('aria-expanded')) === 'false');
  ok('défilement restauré', (await page.evaluate(() => document.body.style.overflow)) !== 'hidden');
  ok('aucune erreur console (mobile)', errors.length === 0, errors.join(' | '));
  await context.close();
}

console.log('\nDiagnostic et pré-remplissage du contact');
{
  const { context, page, errors } = await makePage();
  await page.goto(base + '/#diagnostic', { waitUntil: 'networkidle' });
  await page.waitForTimeout(250);
  await page.getByRole('button', { name: /Un poste ou un logiciel bloque/ }).click();
  await page.getByRole('button', { name: '1 à 5', exact: true }).click();
  await page.getByRole('button', { name: /Cette semaine/ }).click();
  const link = page.locator('#diagnostic a[href^="/contact?need="]').first();
  await link.waitFor({ state: 'visible' });
  const prefillHref = await link.getAttribute('href');
  ok('résultat du diagnostic affiché', (await page.getByText('Format conseillé').count()) > 0);
  ok('format conseillé = intervention ponctuelle', (await page.locator('text=Intervention ponctuelle').count()) > 0);
  ok('lien de pré-remplissage', Boolean(prefillHref && prefillHref.includes('/contact?need=')));
  ok('aucune erreur console (diagnostic)', errors.length === 0, errors.join(' | '));

  console.log('\nFormulaire de contact');
  await page.goto(base + prefillHref, { waitUntil: 'networkidle' });
  await page.waitForTimeout(250);
  ok('besoin pré-rempli', (await page.locator('#need').inputValue()) === 'Dépannage / intervention');
  ok('nombre de postes pré-rempli', (await page.locator('#pcs').inputValue()) === '1 à 5');
  ok('message pré-rempli', (await page.locator('#message').inputValue()).includes('problème informatique'));
  ok('message pré-rempli : mention du diagnostic', (await page.getByText('Votre demande est pré-remplie').count()) > 0);

  await page.getByRole('button', { name: /Envoyer ma demande/ }).click();
  await page.waitForTimeout(150);
  ok('validation : résumé des erreurs', (await page.locator('[role="alert"]').count()) > 0);
  ok('validation : erreur sur le nom', (await page.locator('#name-err').count()) > 0);
  ok('validation : erreur sur le consentement', (await page.locator('#consent-err').count()) > 0);

  await page.route('**/api/contact', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ ok: true }) }),
  );
  await page.fill('#name', 'Camille Test');
  await page.fill('#company', 'Entreprise Test');
  await page.fill('#phone', '034 00 000 00');
  await page.check('#consent');
  await page.getByRole('button', { name: /Envoyer ma demande/ }).click();
  await page.getByText('Merci, votre demande est bien envoyée.').waitFor({ state: 'visible' });
  ok('envoi simulé : écran de remerciement', (await page.getByText('Merci, votre demande est bien envoyée.').count()) > 0);
  ok('envoi simulé : prochaines étapes', (await page.getByText('Ce qui se passe ensuite').count()) > 0);
  await context.close();
}

console.log('\nFAQ, copie et accessibilité');
{
  const { context, page, errors } = await makePage();
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(250);

  const details = page.locator('details[name="faq"]');
  ok('6 questions FAQ', (await details.count()) === 6);
  await page.locator('details[name="faq"] summary').nth(0).click();
  await page.waitForTimeout(100);
  ok('première question ouverte', await details.nth(0).evaluate((node) => node.hasAttribute('open')));
  await page.locator('details[name="faq"] summary').nth(1).click();
  await page.waitForTimeout(100);
  const firstOpen = await details.nth(0).evaluate((node) => node.hasAttribute('open'));
  const secondOpen = await details.nth(1).evaluate((node) => node.hasAttribute('open'));
  ok('accordéon exclusif : la seconde s’ouvre', secondOpen);
  ok('accordéon exclusif : la première se ferme', !firstOpen);

  const copy = page.getByRole('button', { name: /Copier le numéro/ }).first();
  await copy.scrollIntoViewIfNeeded();
  await copy.click();
  await page.getByRole('status').filter({ hasText: 'Numéro copié' }).waitFor({ state: 'visible' });
  ok('toast de copie affiché', (await page.getByRole('status').filter({ hasText: 'Numéro copié' }).count()) > 0);
  const clip = await page.evaluate(() => navigator.clipboard.readText().catch(() => ''));
  ok('numéro copié dans le presse-papiers', clip === '034 92 85 918', clip);

  ok('lien d’évitement présent', (await page.locator('a[href="#contenu"]').count()) > 0);
  ok('icônes décoratives aria-hidden', (await page.locator('svg[aria-hidden="true"]').count()) > 0);
  ok('aucune erreur console (FAQ/copie)', errors.length === 0, errors.join(' | '));
  await context.close();
}

console.log('\nVérifications de routes secondaires');
{
  const { context, page } = await makePage();
  await page.goto(base + '/services', { waitUntil: 'networkidle' });
  ok('services : 3 offres', (await page.locator('article').count()) === 3);

  await page.goto(base + '/maintenance-informatique', { waitUntil: 'networkidle' });
  ok('maintenance : titre', (await page.locator('h1').first().textContent())?.includes('Maintenance informatique mensuelle'));

  await page.goto(base + '/a-propos', { waitUntil: 'networkidle' });
  ok('à propos : titre', (await page.locator('h1').first().textContent())?.includes('À propos'));

  await page.goto(base + '/contact', { waitUntil: 'networkidle' });
  ok('contact : formulaire présent', (await page.locator('form').count()) >= 1);
  ok('contact : aucun message pré-rempli sans paramètres', (await page.getByText('Votre demande est pré-remplie').count()) === 0);
  await context.close();
}

await browser.close();

console.log(`\nRésultat : ${pass} test(s) réussi(s), ${fail} échec(s).`);
process.exit(fail ? 1 : 0);
