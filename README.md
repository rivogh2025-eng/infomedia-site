# Site vitrine INFO-MEDIA iTech

Next.js 15 (App Router) · TypeScript · Tailwind CSS · Resend. Site en français, mobile-first, sans prix affichés.

## Lancer en local

```bash
npm install
cp .env.example .env.local     # puis renseigner les variables
npm run dev                    # http://localhost:3000
npm run typecheck && npm run build   # vérifications
```

## Vérifier le site

Le site doit tourner (`npm run dev` ou `npm run start`) dans un autre terminal.

```bash
npm run check                  # parcours Playwright : routes, SEO, menu mobile, diagnostic, formulaire, FAQ, copie
npm run og                     # régénère public/og-image.png (1200×630) depuis tools/og.html
node tools/shot.mjs            # captures d'écran dans tools/shots/ (ignoré par git)
```

`BASE_URL` permet de cibler une autre adresse (ex. `BASE_URL=https://infomedia-site.vercel.app npm run check`).
Les tests Playwright ont besoin de `playwright` installé globalement (`npm i -g playwright && npx playwright install chromium`), ou dans `PLAYWRIGHT_NODE_MODULES`.

## Configurer le formulaire (Resend)

1. Créer un compte sur https://resend.com **avec l'adresse qui recevra les demandes** (en mode test, Resend n'envoie qu'à cette adresse).
2. Créer une clé API, puis dans `.env.local` : `RESEND_API_KEY=...`, `CONTACT_TO_EMAIL=infomediacfp@gmail.com`.
3. Plus tard : vérifier un domaine dans Resend et mettre `CONTACT_FROM_EMAIL="INFO-MEDIA iTech <contact@votredomaine>"`.
4. Tester un envoi réel avant la mise en ligne. Si l'envoi échoue, le visiteur voit un lien WhatsApp pré-rempli.

Protections : validation zod (client + serveur), champ piège (honeypot), délai minimal de remplissage, limitation à 5 envois / 10 min / IP (par instance). Aucune clé n'est dans le code.

## Déployer sur Vercel (gratuit, offre Hobby)

**Méthode GitHub (recommandée)** : pousser le dépôt sur GitHub, puis https://vercel.com/new → importer le dépôt → ajouter les variables de `.env.example` (Settings → Environment Variables) → Deploy.
Définir `NEXT_PUBLIC_SITE_URL` avec l'adresse finale, puis redéployer (sitemap, Open Graph et données structurées).

**Méthode CLI** : `npx vercel` (connexion, puis suivre l'assistant), `npx vercel --prod`.
Domaine personnalisé : Vercel → Settings → Domains.

## Structure

- `src/lib/site.ts` : coordonnées, offres, problèmes, périmètre, étapes, FAQ, zone d'intervention.
- `src/lib/schema.ts` : schéma zod partagé par le formulaire et l'API.
- `src/app/page.tsx` : accueil (hero + carte de suivi illustrative, problème, avant/après, offres, périmètre, méthode, diagnostic, zone, services complémentaires, FAQ).
- `src/app/*/page.tsx` : services, maintenance, à propos, contact, mentions légales ; `not-found.tsx` pour les 404.
- `src/app/layout.tsx` : métadonnées, Open Graph, JSON-LD (LocalBusiness, WebSite, FAQPage), en-tête, pied de page, barre mobile.
- `src/components/` : `Header`, `Footer`, `StickyBar`, `ContactForm`, `Diagnostic`, `CopyButton`, `Reveal`, `Icon`, `Button`, `ui.tsx` (sections partagées).
- `src/app/globals.css` + `tailwind.config.js` : polices locales (Fraunces, Lexend Deca), palette navy/teal/paper/sand, animations, impression.
- `public/fonts/` : polices WOFF2 auto-hébergées (SIL Open Font License 1.1).
- `tools/` : `check.mjs` (tests), `shot.mjs` (captures), `og.html` + `og.mjs` (image de partage), `pw.mjs` (chargement de Playwright).

## Diagnostic express et pré-remplissage

Le diagnostic de l'accueil (3 questions) et les cartes « situations » ouvrent `/contact` avec des paramètres `need`, `pcs` et `message`.
La page contact valide ces valeurs (liste blanche) avant de pré-remplir le formulaire ; rien n'est envoyé sans l'accord explicite du visiteur.
Le contenu de la carte « Suivi d'intervention » est illustratif et signalé comme tel.

## Modifier les contenus

Les textes et coordonnées sont dans `src/lib/site.ts` ; les pages dans `src/app/*/page.tsx`.

## À compléter avant publication officielle

- `src/app/mentions-legales/page.tsx` : nom légal, NIF, STAT, responsable de publication.
- Logo officiel (actuellement un pictogramme + titre texte), photos réelles, lien Facebook (`NEXT_PUBLIC_FACEBOOK_URL`).
- Confirmer la zone d'intervention, les horaires et délais.
- Tarifs : volontairement non affichés. Ajouter une grille uniquement après validation.
- Tester un envoi réel du formulaire avec une clé Resend de production.
