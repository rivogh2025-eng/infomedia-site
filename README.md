# Site vitrine INFO-MEDIA iTech

Next.js 15 (App Router) · TypeScript · Tailwind CSS · Resend · Google Sheets · WhatsApp. Site en français, mobile-first, sans prix affichés.

## Lancer en local

```bash
npm install
cp .env.example .env.local     # puis renseigner les variables (Windows : Copy-Item .env.example .env.local)
npm run dev                    # http://localhost:3000
npm run typecheck && npm run build   # vérifications
```

## Vérifier le site

Le site doit tourner (`npm run dev` ou `npm run start`) dans un autre terminal.

```bash
npm run check                  # parcours Playwright : routes, SEO, mentions légales, menu mobile, diagnostic, formulaire, FAQ, copie
npm run og                     # régénère public/og-image.png (1200×630) depuis tools/og.html
node tools/shot.mjs            # captures d'écran dans tools/shots/ (ignoré par git)
```

`BASE_URL` permet de cibler une autre adresse (ex. `BASE_URL=https://infomedia-site.vercel.app npm run check`).
Les tests Playwright ont besoin de `playwright` installé globalement (`npm i -g playwright && npx playwright install chromium`), ou dans `PLAYWRIGHT_NODE_MODULES`.

Pour vérifier l'envoi vers Google Sheets et WhatsApp **sans vraies clés** (après `npm run build`) :

```bash
npm run test:notify            # démarre un faux service Sheets / Meta / CallMeBot et teste les replis
```

## Formulaire de contact : e-mail, Google Sheets et WhatsApp

À chaque envoi valide, l'API (`src/app/api/contact/route.ts`) construit une demande structurée (`src/lib/notify.ts`) et prévient **en parallèle** tous les canaux configurés :

| Canal | Variables d'environnement | Rôle |
| --- | --- | --- |
| E-mail (Resend) | `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL` | Notification e-mail |
| Google Sheets | `GOOGLE_SHEETS_WEBHOOK_URL`, `GOOGLE_SHEETS_SECRET` | Ajoute une ligne au tableau de suivi |
| WhatsApp (Meta) | `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_TO`, `WHATSAPP_TEMPLATE_NAME`, `WHATSAPP_TEMPLATE_LANG` | Notification WhatsApp via l'API officielle |
| WhatsApp (CallMeBot) | `CALLMEBOT_APIKEY`, `CALLMEBOT_PHONE` | Notification WhatsApp simple, sans compte Meta ; sert aussi de repli |

Chaque canal est facultatif. La demande est acceptée dès qu'**un** canal configuré a réussi ; si aucun ne l'est, le visiteur voit le lien WhatsApp pré-rempli. Les échecs sont journalisés sans données personnelles (seuls les noms des canaux apparaissent dans les logs Vercel).

Protections conservées : validation zod (client + serveur), champ piège (honeypot), délai minimal de remplissage (3 s), limitation à 5 envois / 10 min / IP (par instance). Aucune clé n'est dans le code.

### 1. E-mail (Resend)

1. Créer un compte sur https://resend.com **avec l'adresse qui recevra les demandes** (en mode test, Resend n'envoie qu'à cette adresse).
2. Créer une clé API, puis dans `.env.local` : `RESEND_API_KEY=...`, `CONTACT_TO_EMAIL=infomediacfp@gmail.com`.
3. Plus tard : vérifier un domaine dans Resend et mettre `CONTACT_FROM_EMAIL="INFO-MEDIA iTech <contact@votredomaine>"`.
4. Tester un envoi réel. Si l'envoi échoue, le visiteur voit un lien WhatsApp pré-rempli.

### 2. Google Sheets (environ 5 minutes, gratuit)

1. Ouvrir le Google Sheet qui doit recevoir les demandes (ou en créer un).
2. Menu **Extensions → Apps Script**, effacer le contenu par défaut et coller tout le fichier `tools/google-sheet.gs`.
3. Dans la première ligne du script, remplacer `REMPLACEZ_MOI_PAR_UNE_LONGUE_PHRASE_SECRETE` par une phrase secrète (par exemple `node -e "console.log(require('crypto').randomBytes(24).toString('hex'))"`).
4. Cliquer **Déployer → Nouveau déploiement → Application web** :
   - **Exécuter en tant que** : moi
   - **Qui a accès** : tout le monde
   - Valider les autorisations demandées, puis copier l'**URL de l'application web** (elle finit par `/exec`).
5. Ajouter les variables :
   - `GOOGLE_SHEETS_WEBHOOK_URL=https://script.google.com/macros/s/.../exec`
   - `GOOGLE_SHEETS_SECRET=la même phrase secrète que dans le script`
6. Envoyer une demande depuis le site : un onglet **Demandes** est créé automatiquement avec les colonnes `Référence`, `Reçue le (Antananarivo)`, `Nom`, `Entreprise`, `Téléphone`, `E-mail`, `Besoin`, `Postes (approx.)`, `Message`, `Source`.

Le script vérifie le secret, évite les doublons de référence, neutralise les débuts de texte interprétables comme formules et répond `{ "ok": true }`. Après toute modification du script : **Déployer → Gérer les déploiements → Modifier → Nouvelle version**.

### 3. WhatsApp — option A : CallMeBot (la plus simple)

1. Enregistrer le numéro **+34 644 51 95 23** dans les contacts WhatsApp du téléphone qui doit recevoir les alertes.
2. Lui envoyer sur WhatsApp le message exact : `I allow callmebot to send me messages`.
3. CallMeBot répond avec une clé API (`apikey`).
4. Ajouter les variables :
   - `CALLMEBOT_APIKEY=la clé reçue`
   - `CALLMEBOT_PHONE=261339484160` (numéro qui reçoit les alertes ; un numéro local commençant par `0` est accepté, ex. `0339484160`)

Chaque demande arrive sous forme de message structuré : référence, date, nom, entreprise, téléphone, e-mail, besoin, nombre de postes et message. CallMeBot est un service gratuit tiers, sans garantie de disponibilité ; il convient très bien aux alertes internes, pas à un usage critique.

### 4. WhatsApp — option B : WhatsApp Cloud API (Meta, API officielle)

1. Sur https://developers.facebook.com, créer une application avec le produit **WhatsApp**, puis récupérer un numéro d'expédition, son **Phone number ID** et un **jeton d'accès**.
2. Ajouter : `WHATSAPP_ACCESS_TOKEN=...`, `WHATSAPP_PHONE_NUMBER_ID=...`, `WHATSAPP_TO=261339484160`.
3. **Hors de la fenêtre de 24 h** (cas normal : le visiteur n'a pas écrit au compte WhatsApp Business), Meta exige un **modèle validé**. Créer dans WhatsApp Manager un modèle utilitaire nommé par exemple `demande_devis` (langue `fr`) avec un corps contenant exactement 7 variables dans cet ordre :

   ```
   Nouvelle demande de devis
   Nom : {{1}}
   Téléphone : {{2}}
   E-mail : {{3}}
   Besoin : {{4}}
   Postes : {{5}}
   Message : {{6}}
   Référence : {{7}}
   ```

   Puis renseigner `WHATSAPP_TEMPLATE_NAME=demande_devis` et `WHATSAPP_TEMPLATE_LANG=fr`.
4. Sans `WHATSAPP_TEMPLATE_NAME`, le site envoie un message texte structuré : Meta ne le remet que si le destinataire a écrit au compte WhatsApp Business depuis moins de 24 h.
5. Si Meta échoue et que `CALLMEBOT_APIKEY` est défini, CallMeBot est tenté automatiquement en repli.

### Données envoyées

Google Sheets reçoit un JSON `{ secret, lead }` avec `lead = { ref, receivedAt, name, company, phone, email, need, pcs, message, source }` (`ref` au format `IM-AAAAMMJJ-XXXX`, `receivedAt` en ISO 8601, `source: "site-web"`).
WhatsApp reçoit les mêmes informations mises en forme (gras WhatsApp, date à l'heure d'Antananarivo) ou les 7 variables du modèle Meta.

### Mettre les variables en ligne

Dans Vercel → projet **infomedia-site** → **Settings → Environment Variables**, ajouter les variables souhaitées (Production, et Preview si utile), puis **redéployer** (push sur `main` ou Deployments → Redeploy). Ne jamais commiter `.env.local` ni les clés.

## Déployer sur Vercel (gratuit, offre Hobby)

**Méthode GitHub (recommandée)** : pousser le dépôt sur GitHub, puis https://vercel.com/new → importer le dépôt → ajouter les variables de `.env.example` (Settings → Environment Variables) → Deploy.
Définir `NEXT_PUBLIC_SITE_URL` avec l'adresse finale, puis redéployer (sitemap, Open Graph et données structurées).

**Méthode CLI** : `npx vercel` (connexion, puis suivre l'assistant), `npx vercel --prod`.
Domaine personnalisé : Vercel → Settings → Domains.

## Structure

- `src/lib/site.ts` : coordonnées, identifiants légaux (`legal`), offres, problèmes, périmètre, étapes, FAQ, zone d'intervention.
- `src/lib/schema.ts` : schéma zod partagé par le formulaire et l'API.
- `src/lib/notify.ts` : demande structurée, formatage e-mail / WhatsApp, envoi Google Sheets, Meta et CallMeBot.
- `src/app/page.tsx` : accueil (hero + carte de suivi illustrative, problème, avant/après, offres, périmètre, méthode, diagnostic, zone, services complémentaires, FAQ).
- `src/app/*/page.tsx` : services, maintenance, à propos, contact, mentions légales ; `not-found.tsx` pour les 404.
- `src/app/layout.tsx` : métadonnées, Open Graph, JSON-LD (LocalBusiness, WebSite, FAQPage), en-tête, pied de page, barre mobile.
- `src/components/` : `Header`, `Footer`, `StickyBar`, `ContactForm`, `Diagnostic`, `CopyButton`, `Reveal`, `Icon`, `Button`, `ui.tsx` (sections partagées).
- `src/app/globals.css` + `tailwind.config.js` : polices locales (Fraunces, Lexend Deca), palette navy/teal/paper/sand, animations, impression.
- `public/fonts/` : polices WOFF2 auto-hébergées (SIL Open Font License 1.1).
- `tools/` : `check.mjs` (tests Playwright), `test-notify.mjs` (tests Sheets / WhatsApp sans clés), `shot.mjs` (captures), `og.html` + `og.mjs` (image de partage), `google-sheet.gs` (script Apps Script à coller dans Google Sheets), `pw.mjs` (chargement de Playwright).

## Mentions légales et identifiants

Les identifiants (NIF `002946`, STAT `85492/13/2017/0/00627`, RCS `2020/A/0046`) sont centralisés dans `site.legal` (`src/lib/site.ts`). Ils s'affichent sur `/mentions-legales` (avec un bouton **Copier les identifiants** pour les contrats et factures), dans le pied de page et dans le JSON-LD (`taxID` et `identifier`). Pour modifier le responsable de la publication, changer `site.legal.publicationManager`.

## Diagnostic express et pré-remplissage

Le diagnostic de l'accueil (3 questions) et les cartes « situations » ouvrent `/contact` avec des paramètres `need`, `pcs` et `message`.
La page contact valide ces valeurs (liste blanche) avant de pré-remplir le formulaire ; rien n'est envoyé sans l'accord explicite du visiteur.
Le contenu de la carte « Suivi d'intervention » est illustratif et signalé comme tel.

## Modifier les contenus

Les textes et coordonnées sont dans `src/lib/site.ts` ; les pages dans `src/app/*/page.tsx`.

## À compléter avant communication officielle

- `site.legal.publicationManager` : préciser le nom du responsable de la publication s'il doit être nommé (sinon « Le représentant légal d'INFO-MEDIA iTech »).
- Logo officiel (actuellement un pictogramme + titre texte), photos réelles, lien Facebook (`NEXT_PUBLIC_FACEBOOK_URL`).
- Confirmer la zone d'intervention, les horaires et délais.
- Tarifs : volontairement non affichés. Ajouter une grille uniquement après validation.
- Configurer Google Sheets et WhatsApp dans Vercel, puis faire un envoi réel depuis le site en ligne pour vérifier la ligne dans le tableau et la réception WhatsApp.
- Tester un envoi réel du formulaire avec une clé Resend de production.
