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
  {
    slug: "password-generator",
    title: "Générateur de mot de passe",
    language: "Python",
    execEngine: "python",
    difficulty: "Débutant",
    description: "Un script Python qui fabrique un mot de passe solide de 12 caractères (lettres + chiffres) avec random et range.",
    instructionsMarkdown:
      "## Mission : générateur de mot de passe\n\nCrée `generer_mot_de_passe()` qui **retourne** une chaîne de 12 caractères mélangant lettres minuscules et chiffres.\n\n1. Importe `random`.\n2. Construis la chaîne caractère par caractère dans une boucle `for` de 12 tours.\n3. À chaque tour, choisis au hasard entre une lettre (`random.choice`) et un chiffre.\n4. Affiche le mot de passe final avec `print` **et** retourne-le avec `return`.\n\n> Astuce : `import string` donne accès à `string.ascii_lowercase` et `string.digits`.",
    guide: {
      spec:
        "**Contexte :** la sécurité des comptes commence par des mots de passe imprévisibles. Tu construis l'outil d'un gestionnaire de mots de passe minimaliste.\n\n**Objectif :** produire une fonction réutilisable `generer_mot_de_passe()` qui génère à chaque appel un mot de passe différent de 12 caractères.\n\n**Livrables :**\n- une fonction sans paramètre, testée par au moins un appel ;\n- un affichage console du mot de passe généré ;\n- un `return` exploitable par le reste du programme.",
      steps: [
        "Importer les modules `random` et `string`, et déclarer les alphabets (`string.ascii_lowercase`, `string.digits`).",
        "Fusionner les alphabets dans une variable `alphabet` unique.",
        "Initialiser une chaîne vide `mdp` qui servira d'accumulateur.",
        "Boucler 12 fois avec `for i in range(12)` et ajouter un caractère aléatoire à chaque tour (`mdp += random.choice(alphabet)`).",
        "Afficher le résultat avec `print(mdp)` puis le retourner avec `return mdp`.",
        "Appeler la fonction une fois pour tester, puis une seconde fois pour vérifier que le résultat change.",
      ],
      architecture:
        "```\ngenerer_mot_de_passe()\n├── import random, string\n├── alphabet = lettres + chiffres\n├── boucle for (12 tours)\n│   └── mdp += random.choice(alphabet)\n├── print(mdp)\n└── return mdp\n```",
      rubric: [
        "Le code s'exécute sans erreur et affiche 12 caractères (4 pts)",
        "La boucle utilise bien `range(12)` et `random.choice` (4 pts)",
        "Le mot de passe contient lettres ET chiffres mélangés (3 pts)",
        "La fonction retourne la valeur avec `return`, pas seulement `print` (3 pts)",
        "Deux appels successifs produisent deux mots de passe différents (2 pts)",
      ],
    },
    video: { id: "uFWYSSsJ_JE", author: "Docstring", title: "Python : Les fonctions" },
    starterCode: "import random\n\n# 1. définit les alphabets\n# 2. boucle 12 tours, choix aléatoire\n# 3. retourne et affiche le mot de passe\n",
    solutionCode:
      "import random\nimport string\n\ndef generer_mot_de_passe():\n    alphabet = string.ascii_lowercase + string.digits\n    mdp = \"\"\n    for i in range(12):\n        mdp += random.choice(alphabet)\n    print(mdp)\n    return mdp\n\ngenerer_mot_de_passe()\n",
    validationRules: {
      patterns: ["import\\s+random", "for\\s+\\w+\\s+in\\s+range\\s*\\(\\s*12\\s*\\)", "random\\.choice\\s*\\(", "return"],
      minLen: 60,
      checks: ["`import random` est présent", "Une boucle de 12 tours est utilisée", "`random.choice()` sélectionne les caractères", "Le mot de passe est retourné avec return"],
    },
    hints: [
      "Commence par `import random` puis `import string` : string.ascii_lowercase = 'abcdefghijklmnopqrstuvwxyz'.",
      "La variable accumulée `mdp = \"\"` grandit à chaque tour : mdp += random.choice(alphabet).",
      "N'oublie pas `print(mdp)` avant `return mdp` — les deux critères sont vérifiés.",
    ],
    xp: 50,
  },
];

export const BUILD_BY_SLUG: Record<string, BuildProject> = Object.fromEntries(BUILDS.map(b => [b.slug, b]));
