# CONVENTIONS PERMANENTES DU PROJET NERUVO (`CLAUDE.md`)

## 1. IDENTITÉ VISUELLE & DESIGN SYSTEM (ANTI-GÉNÉRIQUE — ZÉRO DÉGRADÉ)
- **Marque :** NERUVO (Plateforme gamifiée d'apprentissage du code avec Mentor IA Groq).
- **RÈGLE ABSOLUE ZÉRO DÉGRADÉ :** Interdiction totale de `linear-gradient`, `radial-gradient`, `conic-gradient`, `bg-gradient-*`. Toutes les surfaces, boutons, graphiques et badges utilisent des **couleurs unies franches**.
- **Palette Officielle :**
  - Bleu Nuit Primaire : `#0A1D56` (Survol `#122D7E`)
  - Jaune Ambré Accent : `#FFA500` (Survol `#E59400`)
  - Clair : `#FFFFFF` (Surface), `#F4F6FA` (Secondaire), `#DCE2EC` (Bordures nettes `1px`/`2px`)
  - Sombre : `#090D16` (Surface), `#111827` (Secondaire), `#1E293B` (Bordures nettes `1px`/`2px`)
- **Direction Artistique (Finexy + Codédex) :**
  - Élimine tout look "template générique". Chaque carte doit avoir une hiérarchie typographique marquée (`Plus Jakarta Sans` pour les titres, `JetBrains Mono` pour les compteurs XP/code), des micro-interactions nettes (bordures qui passent en `#FFA500` au survol, ombres dures décalées `4px 4px 0px #0A1D56` sur les éléments gamifiés), et des badges de progression riches.
  - Utilise **exclusivement** `@getpapillon/papicons` (Papicons) pour toutes les icônes de l'application NERUVO — **aucune autre bibliothèque d'icônes n'est autorisée** (Tabler, Lucide, HeroIcons… interdits). Passe par le hub unique `src/lib/icons.tsx` : il réexporte les icônes Papicons sous les noms `Icon*` de l'app et fournit les icônes/logos absents de Papicons (Python, SQL, React, trophée, flamme…) en SVG maison sur grille 24×24, traits épais, coins arrondis, couleur unie `#0A1D56` / `#FFA500` via `currentColor`. Props harmonisées : `size` (nombre), `color`, `className` — **jamais de prop `stroke`** (les icônes Papicons sont des tracés pleins).

## 2. ARCHITECTURE TECHNIQUE & BASE DE DONNÉES
- **Stack :** Next.js App Router, TypeScript strict, Tailwind CSS, Prisma ORM.
- **Base de données :** **PostgreSQL** (Neon) exclusivement. Zéro SQLite, zéro Docker.
- **Paiement & Emails :** SasPay (`src/lib/saspay.ts` + webhook sécurisé) et Gmail SMTP (`src/lib/mailer.ts`).
- **IA Mentor :** SDK `groq-sdk` avec modèle actif (`openai/gpt-oss-120b` par défaut + fallback `openai/gpt-oss-20b`).

## 3. RÈGLE DE CONTENU PÉDAGOGIQUE & VIDÉOS FRANÇAISES
- Tous les cours, projets (*Builds*) et défis doivent être riches, immersifs, narratifs (ambiance quête RPG moderne) et rédigés dans un français impeccable.
- **Règle Vidéo Obligatoire :** Si un cours ou un projet référence un tutoriel vidéo en anglais, tu dois impérativement le remplacer par un **vrai tutoriel vidéo disponible sur YouTube en français** correspondant exactement au sujet (ex: Grafikart, Graven, Docstring, Benjamin Code, Micode, Underscore_), intégré via un lecteur YouTube responsive propre dans la leçon.
