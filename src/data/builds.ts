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
  {
    slug: "calculatrice-js",
    title: "Calculatrice JavaScript",
    language: "JavaScript",
    execEngine: "js",
    difficulty: "Débutant",
    description: "Une calculatrice console en JavaScript : fonctions fléchées addition, soustraction, multiplication et division testées avec console.log.",
    instructionsMarkdown:
      "## Mission : calculatrice console\n\nÉcris quatre fonctions fléchées — `addition`, `soustraction`, `multiplication`, `division` — chacune prenant `(a, b)` et **retournant** le résultat.\n\n1. `const addition = (a, b) => a + b;` (même modèle pour les autres).\n2. `division` doit éviter la division par zéro : si `b === 0`, retourne la chaîne `\"Division par zero\"`.\n3. Affiche chaque résultat avec `console.log`, par exemple `console.log(addition(8, 3))`.\n\n> Le moteur exécute le code et affiche la console directement.",
    guide: {
      spec:
        "**Contexte :** les terminaux de paiement et les calculatrices de budget reposent sur quatre opérations fiables. Tu codes le moteur arithmétique d'une future app de finances personnelles.\n\n**Objectif :** quatre fonctions pures, testées par des appels directs affichés en console.\n\n**Livrables :**\n- quatre fonctions fléchées `(a, b) => résultat` ;\n- une garde anti-division par zéro ;\n- au moins un `console.log` par opération.",
      steps: [
        "Déclarer `addition` et `soustraction` avec la syntaxe fléchée et le return implicite.",
        "Déclarer `multiplication` sur le même modèle.",
        "Déclarer `division` avec un ternaire : `b === 0 ? \"Division par zero\" : a / b`.",
        "Afficher les quatre résultats avec `console.log(addition(8, 3))` etc.",
        "Tester le cas limite avec `console.log(division(5, 0))`.",
      ],
      architecture:
        "```\nmain.js\n├── const addition     = (a, b) => a + b\n├── const soustraction = (a, b) => a - b\n├── const multiplication = (a, b) => a * b\n├── const division    = (a, b) => b === 0 ? \"Division par zero\" : a / b\n└── console.log de chaque test\n```",
      rubric: [
        "Les quatre fonctions utilisent la syntaxe fléchée (5 pts)",
        "division(5, 0) renvoie « Division par zero » sans planter (4 pts)",
        "Chaque opération est appelée et affichée avec console.log (4 pts)",
        "Les résultats affichés sont arithmétiquement justes (3 pts)",
      ],
    },
    video: { id: "Ew7KG2j8eII", author: "From Scratch", title: "Apprendre JavaScript de A à Z — Les bases (1/6)" },
    starterCode: "// 1. addition\n// 2. soustraction\n// 3. multiplication\n// 4. division (b === 0 → \"Division par zero\")\n// 5. console.log de chaque résultat\n",
    solutionCode:
      "const addition = (a, b) => a + b;\nconst soustraction = (a, b) => a - b;\nconst multiplication = (a, b) => a * b;\nconst division = (a, b) => (b === 0 ? \"Division par zero\" : a / b);\n\nconsole.log(addition(8, 3));\nconsole.log(soustraction(8, 3));\nconsole.log(multiplication(8, 3));\nconsole.log(division(8, 3));\nconsole.log(division(5, 0));\n",
    validationRules: {
      patterns: [
        "const\\s+addition\\s*=\\s*\\(\\s*a\\s*,\\s*b\\s*\\)\\s*=>",
        "const\\s+soustraction\\s*=\\s*\\(\\s*a\\s*,\\s*b\\s*\\)\\s*=>",
        "const\\s+multiplication\\s*=\\s*\\(\\s*a\\s*,\\s*b\\s*\\)\\s*=>",
        "const\\s+division\\s*=\\s*\\(\\s*a\\s*,\\s*b\\s*\\)\\s*=>",
        "b\\s*===?\\s*0",
        "console\\.log\\s*\\(",
      ],
      minLen: 80,
      checks: ["Les 4 fonctions fléchées existent (addition, soustraction, multiplication, division)", "division protège contre b === 0", "Les résultats sont affichés avec console.log()"],
    },
    hints: [
      "Modèle unique : const nom = (a, b) => expression — le return est implicite.",
      "Pour division, l'opérateur ternaire est idéal : b === 0 ? \"Division par zero\" : a / b.",
      "Ajoute au moins un console.log par fonction pour valider le dernier critère.",
    ],
    xp: 50,
  },
  {
    slug: "analyse-ventes-sql",
    title: "Analyse de ventes SQL",
    language: "SQL",
    execEngine: "sql",
    difficulty: "Intermédiaire",
    description: "Trois requêtes d'analyse sur la base movies (SQLite navigateur) : filtrage, tri et agrégation avec COUNT et GROUP BY.",
    instructionsMarkdown:
      "## Mission : analyste de données\n\nSur la base `movies` (table avec `title`, `year`, `genre`, `rating`), écris **une seule requête** répondant au cahier :\n\n1. Sélectionne `genre` et le nombre de films par genre.\n2. Compte avec `COUNT(*)` sous le nom `total` (alias avec `AS`).\n3. Regroupe avec `GROUP BY genre` et trie par total décroissant.\n\n> Le résultat doit afficher les colonnes `genre` et `total`.",
    guide: {
      spec:
        "**Contexte :** un distributeur de cinéma veut savoir quels genres remplissent le plus de salles. Tu livres le rapport SQL de première intention.\n\n**Objectif :** une requête agrégée lisible, prête à être branchée sur un graphique.\n\n**Livrables :**\n- colonnes exactes `genre` et `total` ;\n- comptage par genre avec alias ;\n- classement du plus populaire au moins populaire.",
      steps: [
        "Écrire la clause SELECT : `genre` puis `COUNT(*) AS total`.",
        "Cibler la table avec `FROM movies`.",
        "Regrouper les lignes par genre avec `GROUP BY genre`.",
        "Trier le classement avec `ORDER BY total DESC`.",
        "Exécuter et vérifier la forme des colonnes et de l'ordre.",
      ],
      architecture:
        "```\nSELECT  colonnes demandées (genre + comptage)\nFROM    table source (movies)\nGROUP BY regroupement par genre\nORDER BY tri décroissant sur total\n```",
      rubric: [
        "COUNT(*) est présent avec l'alias AS total (4 pts)",
        "GROUP BY genre produit un total par genre (4 pts)",
        "ORDER BY total DESC classe correctement (4 pts)",
        "Les colonnes affichées sont exactement genre et total (4 pts)",
      ],
    },
    video: { id: "XyjeWTU3gGg", author: "Yannick Sayer", title: "Tutoriel français SQL - MySQL et requêtes simples sur une table" },
    starterCode: "-- SELECT genre, COUNT(*) AS total\n-- FROM movies\n-- GROUP BY … ORDER BY …\n",
    solutionCode:
      "SELECT genre, COUNT(*) AS total\nFROM movies\nGROUP BY genre\nORDER BY total DESC;\n",
    validationRules: {
      patterns: ["SELECT\\s+genre\\s*,\\s*COUNT\\s*\\(\\s*\\*\\s*\\)", "AS\\s+total", "GROUP\\s+BY\\s+genre", "ORDER\\s+BY\\s+total\\s+DESC"],
      checks: ["COUNT(*) est sélectionné avec genre", "L'alias AS total est utilisé", "GROUP BY genre regroupe les lignes", "ORDER BY total DESC trie le classement"],
    },
    hints: [
      "COUNT(*) compte toutes les lignes de chaque groupe — place-le juste après genre dans le SELECT.",
      "GROUP BY genre doit venir après FROM movies, et ORDER BY tout à la fin.",
      "L'alias s'écrit COUNT(*) AS total — c'est lui qu'on trie ensuite.",
    ],
    xp: 50,
  },
];

export const BUILD_BY_SLUG: Record<string, BuildProject> = Object.fromEntries(BUILDS.map(b => [b.slug, b]));
