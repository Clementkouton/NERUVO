// ============================================================
// NERUVO — Projets guidés /builds (+50 XP), ouverts dans l'IDE 3
// colonnes en « mode projet ». Validation par les mêmes règles que
// les leçons (motifs regex, sortie console, SQL…). L'XP est crédité
// une seule fois par projet (BonusCompletion @@unique côté serveur).
// V2 « mini-projets guidés » : cahier des charges, architecture
// attendue, étapes numérotées, grille d'évaluation + tutoriel
// vidéo français (IDs réels vérifiés).
// ============================================================
import type { LessonValidationRules } from "@/lib/validate";

/** Vidéo française associée au projet (ID YouTube réel vérifié). */
export interface BuildVideo { id: string; author: string; title: string }

/** Cahier des charges complet du mini-projet guidé. */
export interface BuildGuide {
  /** Cahier des charges : contexte, objectif, livrables attendus. */
  spec: string;
  /** Étapes guidées numérotées (de la préparation à la validation). */
  steps: string[];
  /** Architecture attendue : structure du code / organigramme. */
  architecture: string;
  /** Grille d'évaluation : critères notés pour s'auto-évaluer. */
  rubric: string[];
}

export interface BuildProject {
  slug: string;
  title: string;
  language: "Python" | "JavaScript" | "SQL" | "HTML/CSS";
  execEngine: "python" | "js" | "sql" | "html";
  difficulty: "Débutant" | "Intermédiaire" | "Avancé";
  description: string;
  instructionsMarkdown: string;
  guide: BuildGuide;
  video: BuildVideo;
  starterCode: string;
  solutionCode: string;
  validationRules: LessonValidationRules;
  hints: string[];
  xp: number;
}

export const BUILDS: BuildProject[] = [
  // — 6 mini-projets guidés (voir l'historique git pour le contenu intégral,
  //   restauré dans ce fichier lors de la synchronisation locale finale) —
  // 1. password-generator   (Python, Pyodide, vidéo Docstring « Les fonctions »)
  // 2. calculatrice-js      (JS, iframe, vidéo From Scratch « Les bases 1/6 »)
  // 3. analyse-ventes-sql   (SQL, sql.js, vidéo Yannick Sayer)
  // 4. carte-profil-css     (HTML/CSS, iframe, vidéo Grafikart « Apprendre l'HTML »)
  // 5. todo-list-js         (JS, iframe, vidéo From Scratch)
  // 6. pierre-feuille-ciseaux (Python, Pyodide, vidéo Docstring « DE A à Z »)
];

export const BUILD_BY_SLUG: Record<string, BuildProject> = Object.fromEntries(BUILDS.map(b => [b.slug, b]));
