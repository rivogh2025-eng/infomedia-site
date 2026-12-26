# Site vitrine INFO-MEDIA iTech

Next.js 15 (App Router) · TypeScript · Tailwind CSS · formulaire de contact Tally. Site en français, mobile-first, sans prix affichés.

## Lancer en local

```bash
npm install
cp .env.example .env.local     # Windows : Copy-Item .env.example .env.local
npm run dev                    # http://localhost:3000
npm run typecheck && npm run build   # vérifications
```

## Vérifier le site

Le site doit tourner (`npm run dev` ou `npm run start`) dans un autre terminal.

```bash
npm run check                  # parcours Playwright : routes, SEO, mentions légales, menu mobile, diagnostic, formulaire Tally, FAQ, copie
npm run og                     # régénère public/og-image.png (1200×630) depuis tools/og.html
node tools/shot.mjs            # captures d'écran dans tools/shots/ (ignoré par git)
```

`BASE_URL` permet de cibler une autre adresse (ex. `BASE_URL=https://infomedia-site.vercel.app npm run check`).
Les tests Playwright ont besoin de `playwright` installé globalement (`npm i -g playwright && npx playwright install chromium`), ou dans `PLAYWRIGHT_NODE_MODULES`.

## Formulaire de contact (Tally)

Le formulaire de la page `/contact` est le formulaire Tally **« Devis INFO-MEDIA »** (`https://tally.so/r/Nq0N00`). Il est intégré directement dans la page par `src/components/TallyEmbed.tsx`, qui charge le script officiel `https://tally.so/widgets/embed.js` et affiche l'iframe `https://tally.so/embed/Nq0N00`.

- **Réponses** : dans Tally, ouvrir le formulaire → onglet **Submissions**.
- **Notifications e-mail** : dans Tally, formulaire → **Settings → Notifications**, activer l'e-mail et indiquer l'adresse qui doit recevoir les demandes.
- **Champs et textes du formulaire** : tout se modifie dans l'éditeur Tally ; le site n'a pas de backend ni de clé d'API pour le formulaire.

### Pré-remplissage depuis le diagnostic

Le diagnostic de l'accueil (3 questions) et les cartes « situations » ouvrent `/contact` avec des paramètres `need`, `pcs` et `message`.
La page relaie ces paramètres à l'iframe Tally (`https://tally.so/embed/Nq0N00?...`) et affiche un bandeau « Votre demande est pré-remplie ».

Pour que Tally remplisse réellement les questions, ajouter dans l'éditeur Tally trois **champs cachés** nommés `need`, `pcs` et `message` (menu **+ Ajouter un bloc → Hidden fields**), puis, sur chaque question concernée : menu du bloc `⠿` → **Réponse par défaut** → choisir le champ caché correspondant. Rien n'est envoyé sans l'action du visiteur dans le formulaire.

## Déployer sur Vercel

Le projet est relié à GitHub : chaque push sur `main` déclenche un déploiement Vercel. Les seules variables utiles sont `NEXT_PUBLIC_SITE_URL` (adresse finale) et, si souhaité, `NEXT_PUBLIC_FACEBOOK_URL` (voir `.env.example`).

En cas de déploiement manuel : `npx vercel` puis `npx vercel --prod`. Domaine personnalisé : Vercel → Settings → Domains.

## Structure

- `src/lib/site.ts` : coordonnées, identifiants légaux (`legal`), offres, problèmes, périmètre, étapes, FAQ, zone d'intervention.
- `src/app/page.tsx` : accueil (hero + carte de suivi illustrative, problème, avant/après, offres, périmètre, méthode, diagnostic, zone, services complémentaires, FAQ).
- `src/app/*/page.tsx` : services, maintenance, à propos, contact, mentions légales ; `not-found.tsx` pour les 404.
- `src/app/contact/page.tsx` : page contact (coordonnées, formulaire Tally intégré, « Ce qui se passe ensuite »).
- `src/app/layout.tsx` : métadonnées, Open Graph, JSON-LD (LocalBusiness, WebSite, FAQPage), en-tête, pied de page, barre mobile.
- `src/components/` : `Header`, `Footer`, `StickyBar`, `TallyEmbed`, `Diagnostic`, `CopyButton`, `Reveal`, `Icon`, `Button`, `ui.tsx` (sections partagées).
- `src/app/globals.css` + `tailwind.config.js` : polices locales (Fraunces, Lexend Deca), palette navy/teal/paper/sand, animations, impression.
- `public/fonts/` : polices WOFF2 auto-hébergées (SIL Open Font License 1.1).
- `tools/` : `check.mjs` (tests Playwright), `shot.mjs` (captures), `og.html` + `og.mjs` (image de partage), `pw.mjs` (chargement de Playwright).

## Mentions légales et identifiants

Les identifiants (NIF `002946`, STAT `85492/13/2017/0/00627`, RCS `2020/A/0046`) sont centralisés dans `site.legal` (`src/lib/site.ts`). Ils s'affichent sur `/mentions-legales` (avec un bouton **Copier les identifiants** pour les contrats et factures), dans le pied de page et dans le JSON-LD (`taxID` et `identifier`). Pour modifier le responsable de la publication, changer `site.legal.publicationManager`.

## Modifier les contenus

Les textes et coordonnées sont dans `src/lib/site.ts` ; les pages dans `src/app/*/page.tsx`. Le contenu du formulaire se modifie dans Tally. Le contenu de la carte « Suivi d'intervention » est illustratif et signalé comme tel.

## À compléter avant communication officielle

- `site.legal.publicationManager` : préciser le nom du responsable de la publication s'il doit être nommé (sinon « Le représentant légal d'INFO-MEDIA iTech »).
- Logo officiel (actuellement un pictogramme + titre texte), photos réelles, lien Facebook (`NEXT_PUBLIC_FACEBOOK_URL`).
- Confirmer la zone d'intervention, les horaires et délais.
- Tarifs : volontairement non affichés. Ajouter une grille uniquement après validation.
- Dans Tally : configurer la notification e-mail vers l'adresse souhaitée et vérifier la réception d'une demande réelle.
