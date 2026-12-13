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
| `GROQ_API_KEY` / `GROQ_MODEL` | Mentor IA (llama-3.3-70b-versatile par défaut) |
| `SASPAY_API_KEY` / `SASPAY_MERCHANT_ID` / `SASPAY_BASE_URL` / `SASPAY_WEBHOOK_SECRET` | Passerelle de paiement |
| `GMAIL_USER` / `GMAIL_APP_PASSWORD` | SMTP Gmail (bienvenue, reset, reçu, certificat) |

## 🗺 Carte de l'application

| Route | Rôle |
|---|---|
| `/` | Landing : hero avec démo JS réelle (iframe sandboxée), bento des parcours, section Mentor, tarifs, FAQ |
| `/login`, `/register`, `/forgot-password`, `/reset-password` | Auth complète — JWT `jose` en cookie httpOnly, bcrypt, tokens de reset **hashés** (1 h) |
| `/dashboard` | KPI (XP, niveau, streak, leçons), progression de niveau, activité hebdo (barres unies), reprise rapide, 10 badges |
| `/courses` · `/courses/[courseSlug]` | Catalogue + détail : progression par chapitre, verrouillage `isProOnly` |
| `/learn/[courseSlug]/[lessonSlug]` | IDE 3 colonnes : consignes Markdown + critères + indices progressifs · Monaco + moteur 100 % navigateur · Mentor IA streaming |
| `/pricing` | Tunnel SasPay : checkout → redirection → webhook signé → `isPro` + reçu email |
| `/certificates` · `/verify/[code]` | Certificats `NRV-XXXX-XXXX` et vérification publique |

API : `/api/auth/*` (register, login, logout, forgot, reset) · `/api/progress` · `/api/mentor/chat` (SSE) · `/api/payments/saspay/checkout` · `/api/webhooks/saspay`.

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

Le prompt système (`/api/mentor/chat`) interdit de donner la solution complète : le Mentor explique le concept, pointe la ligne problématique et pose une question. Contexte injecté automatiquement : consigne de la leçon + code courant + dernière sortie/erreur. Quota : 10 messages/jour en Explorateur (table `MentorRequest`), illimité en Pro. Streaming SSE `llama-3.3-70b-versatile`.

## 💳 SasPay & sécurité

- `checkout` : Payment `PENDING` en PostgreSQL → session SasPay → stockage du `transactionId` réel.
- `webhook` : signature **HMAC-SHA256** sur le corps brut (`x-saspay-signature`, comparaison à temps constant), traitement **idempotent** (un paiement `COMPLETED` ne réactive rien), `proExpiresAt` +30 j (mensuel) ou null (à vie), reçu email.
- Sessions : JWT HS256 (7 j) en cookie httpOnly/sameSite=lax/secure en prod ; middleware Edge `jose`.
- Mots de passe bcrypt (10 tours) ; tokens de reset hashés SHA-256, expiration 1 h, usage unique ; anti-énumération sur forgot-password.

## 📚 Contenu pédagogique (migration Codédex)

`scripts/scrape-and-seed-courses.ts` — pipeline **qui ne plante jamais** :
1. **Base locale** `prisma/catalog.json` : 14 parcours complets en français (76 leçons avec solutions + règles de validation, extraites du prototype NERUVO, structure réelle codedex.io).
2. **Scraping** du sitemap `https://www.codedex.io/sitemap.xml` (timeout 15 s, User-Agent dédié, 2 tentatives) → **26 parcours détectés** (12 nouveaux : Java, Java Intermédiaire, Node.js, DSA, Phaser, Pandas, ML, Matplotlib, Copilot, Lua, C#, UI/UX).
3. **Structure** : regroupement des URLs de leçons par chapitres de 6 ; leçons codex additionnelles fusionnées aux parcours de la base locale.
4. **Enrichissement Groq** (JSON strict) pour les leçons sans base locale — **fallback structuré** si l'API est absente.
5. **Upsert idempotent** Course > Chapter > Lesson (+ 10 badges). Les 2 premiers chapitres de chaque parcours sont gratuits, le reste `isProOnly`.

## ✅ Résultats des vérifications (livraison)

| Vérification | Commande | Résultat |
|---|---|---|
| Schéma PostgreSQL | `npx prisma generate` | ✔ client v6.19.3 généré, 11 modèles |
| TypeScript strict | `npx tsc --noEmit` | ✔ **0 erreur** |
| Build production | `npm run build` | ✔ **exit 0** — 18 routes, middleware 39,6 kB |
| Solutions des leçons | `node tools/verify_catalog_solutions.mjs` | ✔ **49 OK / 0 échec** (27 leçons DOM/p5/static validées au navigateur) |
| Zéro dégradé | grep `gradient` sur `src/` | ✔ **0 occurrence** |

**Audit — corrections apportées aux fichiers d'origine** (`backend-reference/` + prototype) :
1. `schema.prisma` : ajout des modèles `PasswordResetToken` (token hashé, expiration, usage unique) et `MentorRequest` (quota Mentor) ; `Lesson.isProOnly` + `Lesson.execEngine` (verrouillage fin et moteur par leçon) ; `Payment.transactionId` nullable (rempli par le webhook — sinon l'insertion `PENDING` violait l'unicité).
2. `saspay.ts` : `require("crypto")` → `import node:crypto` (require interdit en ESM, build cassé) ; lecture **paresseuse** des variables d'env (plus de crash à l'import si `.env` incomplet) ; timeout 20 s sur l'appel checkout.
3. `mailer.ts` : transporteur créé paresseusement (crash à l'import si `GMAIL_*` absent) ; URL d'expédition/logo/CTA dérivées de `NEXT_PUBLIC_APP_URL` (plus de "undefined" dans les emails) ; timeouts SMTP.
4. `mentor/chat/route.ts` : migration vers les sessions JWT maison (l'exemple utilisait `getServerSession` de NextAuth non configuré) ; enregistrement du quota en `MentorRequest` ; réponse de secours si `GROQ_API_KEY` manque ; prompt socratique conservé et renforcé.
5. `scrape-and-seed-courses.ts` : fallback réduit à 1 leçon → **base locale complète** (76 leçons) ; timeouts + retry + User-Agent anti-bot ; gestion des 26 parcours du sitemap ; never-throw (Codédex ou Groq indisponible ≠ échec du seed).
6. Catalogue : incohérence corrigée — `git/01-introduction/04-git-workflow` exigeait `commits: 2` alors que sa solution et ses motifs `cmds` n'en font qu'un (`commits: 1`).
7. `neruvo.html` : logique métier (moteurs, validation, XP `lvlOf`, streak, certificats, badges) portée fidèlement en TypeScript — voir `src/lib/engines.ts`, `validate.ts`, `xp.ts` ; le prototype reste fourni dans l'archive d'origine.

## 🛠 Outils

- `tools/verify_catalog_solutions.mjs` — exécute les solutions du catalogue (python3/node/sqlite3) et compare aux règles : **49 OK / 0 échec**.
- `tools/prep_assets.py` — régénération des logos optimisés intégrés (`public/images/`).
- Scripts d'audit : `extract_catalog.mjs` (extraction neruvo.html → catalog.json) et `fix_catalog_git_rule.py` (correction documentée ci-dessus) — fournis dans l'archive.

## 📁 Structure

```
neruvo/
├── prisma/schema.prisma          # 11 modèles PostgreSQL (User…MentorRequest)
├── prisma/catalog.json           # base pédagogique locale (76 leçons FR)
├── scripts/scrape-and-seed-courses.ts
├── src/middleware.ts             # protection Edge (jose)
├── src/lib/                      # prisma, session, password, xp, certificate, saspay, mailer, engines, validate
├── src/data/catalog.json         # catalogue frontal (bento, sqlDb)
├── src/components/               # ui · layout · landing · auth · dashboard · learn · pricing
├── src/app/                      # pages + api routes (App Router)
├── public/images/                # logo-light, logo-dark, icon-mark (favicon)
└── tools/                        # vérification des solutions, assets
```
# NERUVO
