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
- **Notifications e-mail** : dans Tally, formulaire → **Settings → Notifications**, activer l'e-mail et indiquer l'adresse qui doit recevoir les demandes. À garder activé en secours.
- **Champs et textes du formulaire** : tout se modifie dans l'éditeur Tally ; le site n'a pas de clé d'API pour le formulaire.

### Alertes WhatsApp des demandes (Tally → site → pingwa)

Chaque nouvelle réponse du formulaire « Devis INFO-MEDIA » peut arriver sur WhatsApp :

```
Tally (webhook) → https://infomedia-site.vercel.app/api/tally-webhook?token=… → pingwa → WhatsApp
```

- La route `src/app/api/tally-webhook/route.ts` vérifie le jeton secret de l'URL (et la signature `Tally-Signature` si `TALLY_SIGNING_SECRET` est renseigné), met en forme toutes les réponses (`src/lib/tally-whatsapp.ts`) puis appelle `POST https://pingwa.dev/v1/notify` avec la clé `PINGWA_API_KEY`. Le message part uniquement vers le numéro qui a activé la clé pingwa ; aucun visiteur ne reçoit de message.
- **pingwa** passe par l'API officielle WhatsApp (Meta) : aucun QR code, le numéro personnel n'est pas lié. Le plan gratuit comprend **30 messages par mois** ; ensuite packs sans abonnement (5 $ pour 250 messages) ou offre Pro (9 $/mois pour 500 messages). Messages supprimés après 30 jours, serveurs en Pologne. Service indépendant : garder les e-mails Tally en secours.
- Le message est limité à 1 000 caractères (limite pingwa : 1 024) ; les messages très longs sont coupés avec « … ».

**Mise en place (une seule fois) :**

1. Depuis le téléphone qui doit recevoir les alertes, envoyer `join forms` sur WhatsApp au **+48 697 317 731** (`https://wa.me/48697317731?text=join%20forms`). La réponse contient la clé `pw_…`.
2. Renseigner dans Vercel (Settings → Environment Variables, Production) :
   - `PINGWA_API_KEY` = la clé `pw_…` (secrète) ;
   - `TALLY_WEBHOOK_SECRET` = une chaîne aléatoire longue (ex. `openssl rand -hex 32` ou 32 caractères aléatoires) ;
   - `TALLY_SIGNING_SECRET` = facultatif, même valeur que le « signing secret » ajouté dans Tally.
3. Dans Tally : formulaire → **Integrations → Webhooks → Endpoint URL** :
   `https://infomedia-site.vercel.app/api/tally-webhook?token=<TALLY_WEBHOOK_SECRET>`
   Si un signing secret est configuré dans Tally, ajouter la même valeur dans `TALLY_SIGNING_SECRET`, puis redéployer.
4. Envoyer une vraie demande depuis `/contact` et vérifier la réception WhatsApp (et l'onglet Tally → Webhooks pour le journal des livraisons).

**Test local de la route** (sans pingwa) : lancer un faux serveur sur `http://127.0.0.1:4010`, puis `PINGWA_API_BASE=http://127.0.0.1:4010` avec `PINGWA_API_KEY=test` et `TALLY_WEBHOOK_SECRET=test` ; envoyer un POST JSON de webhook Tally sur `/api/tally-webhook?token=test`. Sans variables configurées, la route répond `503 not_configured`.

### Pré-remplissage depuis le diagnostic

Le diagnostic de l'accueil (3 questions) et les cartes « situations » ouvrent `/contact` avec des paramètres `need`, `pcs` et `message`.
La page relaie ces paramètres à l'iframe Tally (`https://tally.so/embed/Nq0N00?...`) et affiche un bandeau « Votre demande est pré-remplie ».

Pour que Tally remplisse réellement les questions, ajouter dans l'éditeur Tally trois **champs cachés** nommés `need`, `pcs` et `message` (menu **+ Ajouter un bloc → Hidden fields**), puis, sur chaque question concernée : menu du bloc `⠿` → **Réponse par défaut** → choisir le champ caché correspondant. Rien n'est envoyé sans l'action du visiteur dans le formulaire.

## Déployer sur Vercel

Le projet est relié à GitHub : chaque push sur `main` déclenche un déploiement Vercel. Les variables utiles sont `NEXT_PUBLIC_SITE_URL` (adresse finale), `NEXT_PUBLIC_FACEBOOK_URL` si souhaité, et pour les alertes WhatsApp `PINGWA_API_KEY`, `TALLY_WEBHOOK_SECRET` et éventuellement `TALLY_SIGNING_SECRET` (voir `.env.example`).

En cas de déploiement manuel : `npx vercel` puis `npx vercel --prod`. Domaine personnalisé : Vercel → Settings → Domains.

## Structure

- `src/lib/site.ts` : coordonnées, identifiants légaux (`legal`), offres, problèmes, périmètre, étapes, FAQ, zone d'intervention.
- `src/app/page.tsx` : accueil (hero + carte de suivi illustrative, problème, avant/après, offres, périmètre, méthode, diagnostic, zone, services complémentaires, FAQ).
- `src/app/*/page.tsx` : services, maintenance, à propos, contact, mentions légales ; `not-found.tsx` pour les 404.
- `src/app/contact/page.tsx` : page contact (coordonnées, formulaire Tally intégré, « Ce qui se passe ensuite »).
- `src/app/api/tally-webhook/route.ts` + `src/lib/tally-whatsapp.ts` : relais webhook Tally → alerte WhatsApp pingwa (désactivé tant que les variables ne sont pas renseignées).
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
