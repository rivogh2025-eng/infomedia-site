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

### Alertes des demandes (Tally → site → WhatsApp pingwa, e-mail Brevo et/ou push ntfy)

Chaque nouvelle réponse du formulaire « Devis INFO-MEDIA » peut arriver sur WhatsApp, par e-mail, en notification push ntfy, ou sur plusieurs de ces canaux à la fois :

```
Tally (webhook) → https://infomedia-site.vercel.app/api/tally-webhook?token=… ─┬→ pingwa → WhatsApp
                                                                                  ├→ Brevo → e-mail (1 ou plusieurs destinataires)
                                                                                  └→ ntfy.sh → notification push sur téléphone
```

- La route `src/app/api/tally-webhook/route.ts` vérifie le jeton secret de l'URL (et la signature `Tally-Signature` si `TALLY_SIGNING_SECRET` est renseigné), met en forme toutes les réponses (`src/lib/tally-whatsapp.ts` pour WhatsApp, `src/lib/tally-email.ts` pour l'e-mail, `src/lib/tally-ntfy.ts` pour la version courte push) puis prévient chaque canal configuré. Aucun visiteur ne reçoit de message.
- Les canaux sont indépendants : si l'un échoue et qu'un autre réussit, la route répond quand même `200` (Tally ne relance pas et les canaux déjà servis ne reçoivent pas de doublon). Elle ne répond `502 delivery_failed` que si tous les canaux configurés échouent. Le détail par canal est dans la réponse JSON (`channels.whatsapp`, `channels.email`, `channels.ntfy`) et dans les journaux Vercel.
- **WhatsApp (pingwa)** : `POST https://pingwa.dev/v1/notify` avec `PINGWA_API_KEY`, clé d'idempotence `tally-<submissionId>`. API officielle WhatsApp (Meta) : aucun QR code, le numéro personnel n'est pas lié. Plan gratuit : **30 messages par mois** ; ensuite packs sans abonnement (5 $ pour 250 messages) ou offre Pro (9 $/mois pour 500 messages). Messages supprimés après 30 jours, serveurs en Pologne. Message limité à 1 000 caractères (limite pingwa : 1 024) ; les messages très longs sont coupés avec « … ».
- **E-mail (Brevo)** : `POST https://api.brevo.com/v3/smtp/email` avec l'en-tête `api-key`. Plan gratuit : **300 e-mails/jour** (limite journalière qui se réinitialise chaque jour ; au-delà, jusqu'à 1 000 e-mails transactionnels sont mis en file d'attente de nouvelle tentative). L'e-mail n'est pas tronqué, contient toutes les réponses en texte et en HTML, et le champ **Répondre à** pointe vers l'adresse du demandeur (répondre à l'alerte écrit donc directement au prospect). Plusieurs destinataires possibles, séparés par des virgules dans `TALLY_EMAIL_RECIPIENTS` (chacun reçoit l'e-mail ; c'est le serveur du site qui les envoie, pas Tally, donc pas besoin de Tally Pro).
- **Notification push (ntfy.sh)** : `POST https://ntfy.sh/` avec un corps JSON (`topic`, `title`, `message`, `priority: 4`), sans compte ni clé API. Gratuit : **250 messages par jour**, messages jusqu'à 4 Ko. Le topic (`NTFY_TOPIC`) est le seul secret : le garder long et aléatoire. La notification est volontairement une **version courte** (date, nom, entreprise, téléphone, besoin + « Détails complets dans l'e-mail d'alerte ») : ni le message détaillé ni l'e-mail du demandeur ne passent par ntfy, dont le cache de 12 h est hébergé par un tiers. Sur Android, activer « Instant delivery » dans l'app pour éviter les retards de Google (FCM) ; l'app iOS est nettement moins fiable.
- Garder les notifications e-mail natives de Tally activées en secours.

**Mise en place WhatsApp (déjà faite) :**

1. Depuis le téléphone qui doit recevoir les alertes, envoyer `join forms` sur WhatsApp au **+48 697 317 731** (`https://wa.me/48697317731?text=join%20forms`). La réponse contient la clé `pw_…`.
2. Dans Vercel (Settings → Environment Variables, Production) : `PINGWA_API_KEY` = la clé `pw_…` (secrète) ; `TALLY_WEBHOOK_SECRET` = jeton de l'URL ; `TALLY_SIGNING_SECRET` = facultatif, même valeur que le « signing secret » ajouté dans Tally.
3. Dans Tally : formulaire → **Integrations → Webhooks → Endpoint URL** :
   `https://infomedia-site.vercel.app/api/tally-webhook?token=<TALLY_WEBHOOK_SECRET>`

**Mise en place de l'e-mail Brevo :**

1. Créer un compte gratuit sur `https://www.brevo.com` (choisir l'offre **Free**). Une validation du compte par Brevo peut être demandée avant l'envoi.
2. Vérifier l'adresse expéditrice : **Settings → Senders & domains → Add a sender** (nom + adresse e-mail), puis cliquer sur le lien de confirmation reçu sur cette adresse. Pour un usage durable et une meilleure délivrabilité, authentifier aussi le domaine (DKIM/SPF) dans **Senders & domains → Domains** si l'adresse utilise un domaine dont vous avez la main. La réponse de Brevo (code `400` avec `code: "invalid_parameter"` et un message sur l'expéditeur) est visible dans les journaux Vercel si l'expéditeur n'est pas vérifié.
3. Créer une clé API : **Settings → SMTP & API → API Keys → Generate API key**, nom par ex. `infomedia-site`, permission **Transactional email = All** (niveau requis pour envoyer), copier la clé `xkeysib-…` (affichée une seule fois).
4. Renseigner dans Vercel (Production) :
   - `BREVO_API_KEY` = la clé `xkeysib-…` (secrète) ;
   - `BREVO_SENDER_EMAIL` = l'adresse expéditrice vérifiée à l'étape 2 ;
   - `BREVO_SENDER_NAME` = facultatif (défaut `INFO-MEDIA`) ;
   - `TALLY_EMAIL_RECIPIENTS` = les adresses qui reçoivent les alertes, séparées par des virgules.
5. Redéployer (`vercel --prod --yes`) : un changement de variable n'est actif qu'après nouveau déploiement. Rien à changer dans Tally.
6. Envoyer une vraie demande depuis `/contact` et vérifier la réception WhatsApp **et** e-mail.

**Mise en place du push ntfy :**

1. Installer l'app **ntfy** sur le téléphone (Android : Play Store ou F-Droid ; iOS : App Store), puis s'abonner au topic (`+` → coller le topic → **Subscribe**).
2. Choisir un topic long et aléatoire, par ex. `infomedia-itech-2027-38v67accwyef` (a-z, A-Z, 0-9, `_`, `-` ; 64 caractères max). Toute personne qui le connaît peut lire les notifications ou en publier : ne pas le mettre dans le code du site ni dans un document public.
3. Renseigner dans Vercel (Production) : `NTFY_TOPIC` = le topic (sensible) ; `NTFY_SERVER` facultatif (défaut `https://ntfy.sh`, ou serveur auto-hébergé).
4. Redéployer (`vercel --prod --yes`). Rien à changer dans Tally.
5. Envoyer une vraie demande depuis `/contact` et vérifier la notification sur le téléphone (et l'e-mail Brevo).

**Test local de la route** (sans pingwa, Brevo ni ntfy) : lancer un faux serveur sur `http://127.0.0.1:4010`, puis `PINGWA_API_BASE=http://127.0.0.1:4010`, `BREVO_API_BASE=http://127.0.0.1:4010`, `PINGWA_API_KEY=test`, `BREVO_API_KEY=test`, `BREVO_SENDER_EMAIL=alertes@example.com`, `TALLY_EMAIL_RECIPIENTS=dest@example.com`, `NTFY_SERVER=http://127.0.0.1:4010`, `NTFY_TOPIC=infomedia-test`, `TALLY_WEBHOOK_SECRET=test` ; envoyer un POST JSON de webhook Tally sur `/api/tally-webhook?token=test`. Sans variables configurées (ou sans destinataire e-mail valide, sans pingwa et sans topic ntfy valide), la route répond `503 not_configured`.

### Pré-remplissage depuis le diagnostic

Le diagnostic de l'accueil (3 questions) et les cartes « situations » ouvrent `/contact` avec des paramètres `need`, `pcs` et `message`.
La page relaie ces paramètres à l'iframe Tally (`https://tally.so/embed/Nq0N00?...`) et affiche un bandeau « Votre demande est pré-remplie ».

Pour que Tally remplisse réellement les questions, ajouter dans l'éditeur Tally trois **champs cachés** nommés `need`, `pcs` et `message` (menu **+ Ajouter un bloc → Hidden fields**), puis, sur chaque question concernée : menu du bloc `⠿` → **Réponse par défaut** → choisir le champ caché correspondant. Rien n'est envoyé sans l'action du visiteur dans le formulaire.

## Déployer sur Vercel

Le projet est relié à GitHub : chaque push sur `main` déclenche un déploiement Vercel. Les variables utiles sont `NEXT_PUBLIC_SITE_URL` (adresse finale), `NEXT_PUBLIC_FACEBOOK_URL` si souhaité, et pour les alertes `TALLY_WEBHOOK_SECRET`, `TALLY_SIGNING_SECRET`, `PINGWA_API_KEY`, `BREVO_API_KEY`, `BREVO_SENDER_EMAIL`, `BREVO_SENDER_NAME`, `TALLY_EMAIL_RECIPIENTS`, `NTFY_TOPIC` et `NTFY_SERVER` (voir `.env.example`).

En cas de déploiement manuel : `npx vercel` puis `npx vercel --prod`. Domaine personnalisé : Vercel → Settings → Domains.

## Structure

- `src/lib/site.ts` : coordonnées, identifiants légaux (`legal`), offres, problèmes, périmètre, étapes, FAQ, zone d'intervention.
- `src/app/page.tsx` : accueil (hero + carte de suivi illustrative, problème, avant/après, offres, périmètre, méthode, diagnostic, zone, services complémentaires, FAQ).
- `src/app/*/page.tsx` : services, maintenance, à propos, contact, mentions légales ; `not-found.tsx` pour les 404.
- `src/app/contact/page.tsx` : page contact (coordonnées, formulaire Tally intégré, « Ce qui se passe ensuite »).
- `src/app/api/tally-webhook/route.ts` + `src/lib/tally-whatsapp.ts` + `src/lib/tally-email.ts` + `src/lib/tally-ntfy.ts` : relais webhook Tally → alertes WhatsApp pingwa, e-mail Brevo et push ntfy (chaque canal est désactivé tant que ses variables ne sont pas renseignées).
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
