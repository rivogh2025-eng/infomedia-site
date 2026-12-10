# Site vitrine INFO-MEDIA iTech

Next.js 15 (App Router) · TypeScript · Tailwind CSS · Resend. Site en français, mobile-first, sans prix affichés.

## Lancer en local
```bash
npm install
cp .env.example .env.local     # puis renseigner les variables
npm run dev                    # http://localhost:3000
npm run typecheck && npm run build   # vérifications
```

## Configurer le formulaire (Resend)
1. Créer un compte sur https://resend.com **avec l’adresse qui recevra les demandes** (en mode test, Resend n’envoie qu’à cette adresse).
2. Créer une clé API, puis dans `.env.local` : `RESEND_API_KEY=...`, `CONTACT_TO_EMAIL=infomediacfp@gmail.com`.
3. Plus tard : vérifier un domaine dans Resend et mettre `CONTACT_FROM_EMAIL="INFO-MEDIA iTech <contact@votredomaine>"`.
4. Tester un envoi réel avant la mise en ligne. Si l’envoi échoue, le visiteur voit un lien WhatsApp pré-rempli.

Protections : validation zod (client + serveur), champ piège (honeypot), délai minimal de remplissage, limitation à 5 envois / 10 min / IP (par instance). Aucune clé n’est dans le code.

## Déployer sur Vercel (gratuit, offre Hobby)
**Méthode GitHub (recommandée)** : `git init && git add . && git commit -m "Site INFO-MEDIA"`, pousser sur un dépôt GitHub, puis https://vercel.com/new → importer le dépôt → ajouter les variables de `.env.example` (Settings → Environment Variables) → Deploy. L’adresse `xxx.vercel.app` est fournie. Définir `NEXT_PUBLIC_SITE_URL` avec cette adresse, puis redéployer (sitemap et SEO).
**Méthode CLI** : `npx vercel` (connexion, puis suivre l’assistant), `npx vercel --prod`.
Domaine personnalisé : Vercel → Settings → Domains.

## Modifier les contenus
Tout le texte et les coordonnées sont dans `src/lib/site.ts` ; les pages dans `src/app/*/page.tsx`.

## À compléter avant publication officielle
- `src/app/mentions-legales/page.tsx` : nom légal, NIF, STAT, responsable de publication.
- Logo officiel (actuellement un titre texte dans `Header`), photos réelles, lien Facebook (`NEXT_PUBLIC_FACEBOOK_URL`).
- Confirmer la zone d’intervention, les horaires et délais.
- Tarifs : volontairement non affichés. Ajouter une grille uniquement après validation.
