# NERUVO — Plateforme d'apprentissage gamifiée du code

Next.js (App Router) · TypeScript strict · Tailwind CSS · PostgreSQL + Prisma (Neon) · Mentor IA Groq · SasPay

**Charte : FLAT DESIGN STRICT — zéro dégradé** · Bleu Nuit `#0A1D56` (hover `#122D7E`) · Jaune Ambré `#FFA500` (hover `#E59400`) · Icônes exclusivement Tabler.

---

## 🚀 Démarrage en local

```bash
npm install                # installe les dépendances (prisma generate s'exécute en postinstall)
cp .env.example .env       # renseigne DATABASE_URL (Neon) + AUTH_SECRET + GROQ_API_KEY…
npx prisma db push         # crée les tables sur PostgreSQL (zéro Docker, zéro SQLite)
npm run seed:courses       # migration Codédex → 26 parcours + 76 leçons FR + 10 badges (idempotent)
npm run dev                # http://localhost:3000
```

Production : `npm run build` puis `npm start`. Type-check indépendant : `npm run typecheck` (tsc --noEmit, 0 erreur).

## 🔐 Variables d'environnement (.env)

| Variable | Rôle |
|---|---|
| `DATABASE_URL` | PostgreSQL — Neon recommandé (`?sslmode=require`) |
| `AUTH_SECRET` | Signature des JWT de session (`openssl rand -base64 48`) |
| `NEXT_PUBLIC_APP_URL` | URL publique (liens emails, resets, certificats) |
| `GROQ_API_KEY` / `GROQ_MODEL` | Mentor IA — **`openai/gpt-oss-120b` par défaut** (repli auto : `openai/gpt-oss-20b` puis `qwen/qwen3.6-27b`) |
| `SASPAY_API_KEY` / `SASPAY_MERCHANT_ID` / `SASPAY_BASE_URL` / `SASPAY_WEBHOOK_SECRET` | Passerelle de paiement |
| `GMAIL_USER` / `GMAIL_APP_PASSWORD` | SMTP Gmail (bienvenue, reset, reçu, certificat) |

## 🗺 Carte de l'application

| Route | Rôle |
|---|---|
| `/` | Landing : hero avec démo JS réelle (iframe sandboxée), bento des parcours, section Mentor, tarifs, FAQ |
| `/login`, `/register`, `/forgot-password`, `/reset-password` | Auth complète — JWT `jose` en cookie httpOnly, bcrypt, tokens de reset **hashés** (1 h) |
| `/dashboard` | **Style Finexy** : sidebar `w-64` + topbar `h-16`, 4 cartes KPI, graphique XP empilé (filtre semaine/mois), tableau des parcours en cours, Prochaine Quête, badges |
| `/courses` · `/courses/[courseSlug]` | Catalogue + détail : progression par chapitre, verrouillage `isProOnly` |
| `/learn/[courseSlug]/[lessonSlug]` | IDE 3 colonnes : consignes Markdown + critères + indices progressifs · Monaco + moteur 100 % navigateur · Mentor IA streaming avec **sélecteur de modèle Groq** |
| `/practice` | Défis quotidiens (+5 XP bonus) filtrables par langage — réponse re-vérifiée côté serveur |
| `/builds` · `/builds/[slug]` | Projets guidés (+50 XP) ouverts dans l'IDE 3 colonnes en mode projet |
| `/leaderboard` | Podium Top 3 + tableau classé (requête réelle sur `User`, pagination) |
| `/settings` | Profil, mot de passe, statut d'abonnement, historique SasPay |
| `/terms` · `/privacy` | Pages légales (zéro lien mort depuis le footer) |
| `/pricing` | Tunnel SasPay : checkout → redirection → webhook signé → `isPro` + reçu email |
| `/certificates` · `/verify/[code]` | Certificats `NRV-XXXX-XXXX` et vérification publique |

API : `/api/auth/*` (register, login, logout POST, forgot, reset) · `/api/progress` · `/api/mentor/chat` (SSE) · `/api/bonus/complete` (XP défis & projets) · `/api/account/profile` · `/api/account/password` · `/api/payments/saspay/checkout` · `/api/webhooks/saspay`.

Les routes authentifiées partagent un **App Shell** commun (`src/app/(app)/layout.tsx` + `src/components/layout/app-shell.tsx`) : sidebar fixe avec carte upgrade Pro, topbar avec recherche rapide (cours + leçons), badges Streak/XP, bascule thème et menu utilisateur.

## ⚙️ Moteurs d'exécution (100 % navigateur, zéro Docker)

| Parcours | Moteur | Implémentation (`src/lib/engines.ts`) |
|---|---|---|
| Python, NumPy, Pandas, Matplotlib, ML | Pyodide 0.26.4 (WebAssembly) | Web Worker (blob) + fallback main thread, `input()` via `rules.inputDefaults`, timeout 25 s |
| JavaScript, Node.js, DSA, Phaser | iframe `sandbox="allow-scripts"` | console capturée via postMessage (`nfmt` = JSON.stringify) |
| HTML, CSS, p5.js | iframe live + assertions | `getComputedStyle`, sélecteurs/texte/comptage, détection pixels canvas p5 |
| SQL | sql.js 1.11.0 (SQLite WASM) | base réelle « Ciné Popcorn » (14 films + réalisateurs) |
| Command Line, Git | simulateur de fs virtuel | pwd/ls/cd/mkdir/cat/echo>/mv/rm + git init/add/commit/log/remote/push |
| Java, C#, Lua, théorie | analyse statique | motifs regex `patterns` (moteur non exécutable dans un navigateur) |

Validation (`src/lib/validate.ts`, portage fidèle du prototype) : `stdout`, `stdoutContains`, `stdoutAny`, `patterns`, `minLen`, `dom`, `columns`, `columnsContains`, `rowCount`, `mustRows`, `mustCells`, `cmds`, `state` (git), `canvas`.

## 🧠 Mentor IA — règle socratique

Le prompt système (`/api/mentor/chat`) interdit de donner la solution complète : le Mentor explique le concept, pointe la ligne problématique et pose une question. Contexte injecté automatiquement : consigne de la leçon + code courant + dernière sortie/erreur. Quota : 10 messages/jour en Explorateur (table `MentorRequest`), illimité en Pro.

**Modèles Groq** (`src/lib/groq-models.ts`) : `llama-3.3-70b-versatile` étant déprécié chez Groq (404 `model_not_found`), le modèle par défaut est **`openai/gpt-oss-120b`**, avec **chaîne de repli automatique** sur `openai/gpt-oss-20b` puis `qwen/qwen3.6-27b` en cas de 404/429. Un sélecteur discret dans le header du panneau Mentor permet de changer de modèle en un clic.

## 💳 SasPay & sécurité

- `checkout` : Payment `PENDING` en PostgreSQL → session SasPay → stockage du `transactionId` réel.
- `webhook` : signature **HMAC-SHA256** sur le corps brut (`x-saspay-signature`, comparaison à temps constant), traitement **idempotent** (un paiement `COMPLETED` ne réactive rien), `proExpiresAt` +30 j (mensuel) ou null (à vie), reçu email.
- Sessions : JWT HS256 (7 j) en cookie httpOnly/sameSite=lax/secure en prod ; middleware Edge `jose`.
- Mots de passe bcrypt (10 tours) ; tokens de reset hashés SHA-256, expiration 1 h, usage unique ; anti-énumération sur forgot-password.
- Déconnexion : `POST /api/auth/logout` uniquement — aucun GET, aucun risque de déconnexion via prefetch `<Link>`.

## 📚 Contenu pédagogique (migration Codédex)

`scripts/scrape-and-seed-courses.ts` — pipeline **qui ne plante jamais** :
1. **Base locale** `src/data/catalog.json` (source unique) : 14 parcours complets en français (76 leçons avec solutions + règles de validation, extraites du prototype NERUVO, structure réelle codedex.io).
2. **Scraping** du sitemap `https://www.codedex.io/sitemap.xml` (timeout 15 s, User-Agent dédié, 2 tentatives) → **26 parcours détectés** (12 nouveaux : Java, Java Intermédiaire, Node.js, DSA, Phaser, Pandas, ML, Matplotlib, Copilot, Lua, C#, UI/UX).
3. **Structure** : regroupement des URLs de leçons par chapitres de 6 ; leçons codex additionnelles fusionnées aux parcours de la base locale.
4. **Enrichissement Groq** (JSON strict) pour les leçons sans base locale — **fallback structuré** si l'API est absente.
5. **Upsert idempotent** Course > Chapter > Lesson (+ 10 badges). Les 2 premiers chapitres de chaque parcours sont gratuits, le reste `isProOnly`.

XP bonus hors leçons : `/practice` (+5) et `/builds` (+50) crédités une seule fois par utilisateur via la table `BonusCompletion` (`@@unique([userId, kind, refSlug])`), avec **re-validation serveur** des réponses et du code.

## ✅ Résultats des vérifications (livraison)

| Vérification | Commande | Résultat |
|---|---|---|
| Schéma PostgreSQL | `npx prisma generate` | ✔ client v6.19.3 généré, 12 modèles |
| TypeScript strict | `npx tsc --noEmit` | ✔ **0 erreur** |
| Build production | `npm run build` | ✔ **exit 0** — 32 routes, middleware 39,6 kB |
| Solutions des leçons | `node tools/verify_catalog_solutions.mjs` | ✔ **49 OK / 0 échec** (27 leçons DOM/p5/static validées au navigateur) |
| Zéro dégradé | grep `gradient` sur `src/` | ✔ **0 occurrence** |

## 🛠 Corrections récentes (sprint UI & fonctionnalités)

1. **Mentor Groq** : modèle déprécié `llama-3.3-70b-versatile` → `openai/gpt-oss-120b` + repli `openai/gpt-oss-20b` → `qwen/qwen3.6-27b` ; sélecteur de modèle dans le panneau Mentor ; `.env.example` à jour.
2. **Mode sombre** : labels et inputs auth (`text-slate-800 dark:text-slate-100`, champs `bg-white dark:bg-[#161F33]`), footer désormais `dark:bg-[#090D16]`, navbar et logos responsives au thème, colonnes de l'IDE 3 colonnes (`min-w-0` — la colonne consignes n'est plus écrasée), bouton Réinitialiser lisible sur fond sombre.
3. **Icône flottante « N »** (Next.js dev tools) qui chevauchait le panneau de validation : désactivée via `devIndicators: false`.
4. **Dashboard refait sur le modèle Finexy** : App Shell sidebar + topbar, cartes KPI à badge de variation, graphique empilé `#0A1D56`/`#FFA500` avec filtre semaine/mois, tableau des parcours en cours, Prochaine Quête, derniers badges.
5. **Nouvelles pages** : `/practice`, `/builds` (+ IDE projet), `/leaderboard`, `/settings`, `/terms`, `/privacy` — navigation complète, zéro lien mort.
6. **Catalogue unifié** : `prisma/catalog.json` fusionné dans `src/data/catalog.json` (source unique — seeder, outils et frontend lisent le même fichier).

## 🖼 Logos & assets

Les PNG `public/images/` (logo-light, logo-dark, icon-mark) sont lourds (~1,3 Mo) et binaires : le dépôt embarque à la place des **versions optimisées quantifiées** en base64 (`src/lib/logo-assets.ts`), servies par les route handlers `src/app/images/*.png/route.ts`. Si tu déposes les PNG originaux dans `public/images/`, Next.js les sert automatiquement en priorité — zéro changement de code.

Aucun `package-lock.json` n'est commité (générable) : `npm install` recrée le lockfile depuis `package.json`.

## 🛠 Outils

- `tools/verify_catalog_solutions.mjs` — exécute les solutions du catalogue (python3/node/sqlite3) et compare aux règles : **49 OK / 0 échec**.
- Scripts d'audit : `extract_catalog.mjs` (extraction neruvo.html → `src/data/catalog.json`) et `fix_catalog_git_rule.py` — fournis avec le projet.

## 📁 Structure

```
neruvo/
├── prisma/schema.prisma          # 12 modèles PostgreSQL (User…BonusCompletion)
├── scripts/scrape-and-seed-courses.ts
├── src/middleware.ts             # protection Edge (jose)
├── src/lib/                      # prisma, session, password, xp, certificate, saspay, mailer, engines, validate, groq-models, logo-assets
├── src/data/catalog.json         # catalogue pédagogique (source unique : seeder + frontend)
├── src/data/practice.ts          # 12 défis quotidiens /practice (+5 XP)
├── src/data/builds.ts            # 6 projets guidés /builds (+50 XP)
├── src/components/               # ui · layout (app-shell) · landing · auth · dashboard · learn · practice · builds · settings · pricing
├── src/app/(app)/                # espace authentifié (dashboard, courses, practice, builds, leaderboard, settings, certificates)
├── src/app/api/                  # auth, progress, mentor/chat, bonus/complete, account, payments, webhooks
├── src/app/images/*.png/route.ts # repli base64 des logos (public/images/ a priorité)
└── tools/                        # vérification des solutions, assets
```
