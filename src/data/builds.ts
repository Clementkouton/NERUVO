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
    video: { id: "XyjeWTU3gGg", author: "Yannick Sayer", title: "Tutoriel français SQL — MySQL et requêtes simples sur une table" },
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
  {
    slug: "carte-profil-css",
    title: "Carte de profil HTML/CSS",
    language: "HTML/CSS",
    execEngine: "html",
    difficulty: "Débutant",
    description: "Une carte de profil complète : structure HTML sémantique + styles flat avec background, border-radius et color.",
    instructionsMarkdown:
      "## Mission : carte de profil\n\nCompose une carte avec `<div class=\"card\">` contenant :\n\n1. Un `<h2>` avec ton pseudo.\n2. Un `<p>` de présentation.\n3. Un `<button>` « Suivre ».\n\nPuis ajoute un bloc `<style>` : `.card` reçoit un `background`, un `border-radius` et un `padding` ; `h2` une `color`.",
    guide: {
      spec:
        "**Contexte :** les réseaux de développeurs affichent des cartes de profil stylisées. Tu conçois la carte NERUVO d'un membre.\n\n**Objectif :** une carte visible dans l'aperçu, structurée en HTML sémantique et stylisée en CSS flat.\n\n**Livrables :**\n- structure `div.card > h2 + p + button` ;\n- bloc `<style>` complet pour la carte et le titre.",
      steps: [
        "Écrire la structure HTML : div.card englobant h2, p puis button.",
        "Ouvrir un bloc `<style>` en fin de document.",
        "Styler `.card` : background, border-radius (16px), padding (20px).",
        "Donner une couleur au titre avec `h2 { color: #0A1D56; }`.",
        "Vérifier l'aperçu : la carte doit ressembler à un composant de profil réel.",
      ],
      architecture:
        "```\nindex.html\n├── div.card\n│   ├── h2 (pseudo)\n│   ├── p (présentation)\n│   └── button (Suivre)\n└── style\n    ├── .card { background, border-radius, padding }\n    └── h2 { color }\n```",
      rubric: [
        "La structure div.card > h2/p/button est sémantique (4 pts)",
        "Les trois propriétés .card sont présentes et cohérentes (4 pts)",
        "Le titre porte une couleur explicite (3 pts)",
        "L'aperçu montre une carte esthétique, sans débordement (3 pts)",
      ],
    },
    video: { id: "oEAuNzWXRjM", author: "Grafikart.fr", title: "Apprendre l'HTML : Introduction" },
    starterCode: "<div class=\"card\">\n  <!-- h2, p, button ici -->\n</div>\n\n<style>\n/* .card { … } */\n</style>\n",
    solutionCode:
      '<div class="card">\n  <h2>awa_codes</h2>\n  <p>Apprentie développeuse — Python et SQL.</p>\n  <button>Suivre</button>\n</div>\n\n<style>\n  .card {\n    background: #FFFFFF;\n    border-radius: 16px;\n    padding: 20px;\n  }\n  h2 { color: #0A1D56; }\n</style>\n',
    validationRules: {
      patterns: [
        '<div\\s+class\\s*=\\s*["\']card["\']',
        "<h2>[^<]+</h2>",
        "<p>[^<]+</p>",
        "<button>[^<]+</button>",
        "<style>",
        "border-radius\\s*:",
        "background\\s*:",
        "color\\s*:",
      ],
      checks: ["div.card structure la carte", "Un titre <h2> et un paragraphe <p> existent", "Un <button> d'action est présent", "Le bloc <style> stylise .card (background, border-radius, padding, color)"],
    },
    hints: [
      "La structure : <div class=\"card\"> englobe h2, p puis button.",
      "Dans <style>, chaque propriété se termine par « ; » — background, border-radius, padding.",
      "Donne une couleur au h2 avec color: #0A1D56 (le bleu NERUVO).",
    ],
    xp: 50,
  },
  {
    slug: "todo-list-js",
    title: "To-do list JavaScript",
    language: "JavaScript",
    execEngine: "js",
    difficulty: "Intermédiaire",
    description: "Un gestionnaire de tâches en console : tableau d'objets, ajout via push, filtrage avec filter() et comptage des tâches restantes.",
    instructionsMarkdown:
      "## Mission : to-do list console\n\n1. Crée `taches`, un tableau d'objets `{ texte, faite }` (au moins 2 tâches).\n2. Ajoute une fonction `ajouter(texte)` qui fait `taches.push({ texte, faite: false })`.\n3. Écris `restantes()` qui retourne `taches.filter(t => !t.faite).length`.\n4. Affiche tes résultats avec `console.log`.",
    guide: {
      spec:
        "**Contexte :** chaque application de productivité commence par une liste de tâches. Tu codes le cœur logique d'un gestionnaire, avant toute interface graphique.\n\n**Objectif :** un état en mémoire manipulé par deux fonctions (`ajouter`, `restantes`) et vérifié par la console.\n\n**Livrables :**\n- un tableau d'objets initial (2 tâches minimum) ;\n- une fonction d'ajout qui pousse une tâche non faite ;\n- une fonction de comptage qui filtre les tâches en cours.",
      steps: [
        "Déclarer `taches` : un tableau contenant au moins deux objets { texte, faite }.",
        "Écrire `ajouter(texte)` qui pousse `{ texte, faite: false }` (raccourci de propriété).",
        "Écrire `restantes()` qui retourne `taches.filter(t => !t.faite).length`.",
        "Appeler `ajouter(\"Reviser les f-strings\")` pour tester.",
        "Afficher le compteur avec `console.log(\"Tâches restantes :\", restantes())`.",
      ],
      architecture:
        "```\ntaches = [{ texte, faite }]\n├── ajouter(texte) → taches.push({ texte, faite: false })\n├── restantes()    → taches.filter(t => !t.faite).length\n└── console.log du compteur\n```",
      rubric: [
        "Le tableau d'objets est bien formé (texte + faite) (4 pts)",
        "ajouter() utilise push et met faite à false (4 pts)",
        "restantes() filtre avec filter() et retourne un nombre (4 pts)",
        "La console affiche le résultat après l'ajout de test (2 pts)",
      ],
    },
    video: { id: "Ew7KG2j8eII", author: "From Scratch", title: "Apprendre JavaScript de A à Z — Les bases (1/6)" },
    starterCode: "// const taches = [{ texte: …, faite: false }, …]\n// function ajouter(texte) { … }\n// function restantes() { … }\n// console.log(…)\n",
    solutionCode:
      'const taches = [\n  { texte: "Valider la leçon SQL", faite: true },\n  { texte: "Terminer la calculatrice", faite: false },\n];\n\nfunction ajouter(texte) {\n  taches.push({ texte, faite: false });\n}\n\nfunction restantes() {\n  return taches.filter(t => !t.faite).length;\n}\n\najouter("Reviser les f-strings");\nconsole.log("Tâches restantes :", restantes());\n',
    validationRules: {
      patterns: ["const\\s+taches\\s*=\\s*\\[", "texte", "faite", "\\.push\\s*\\(", "\\.filter\\s*\\(\\s*t\\s*=>\\s*!\\s*t\\.faite\\s*\\)", "console\\.log\\s*\\("],
      minLen: 100,
      checks: ["Un tableau d'objets { texte, faite } est déclaré", "ajouter() utilise .push()", "restantes() filtre les tâches non faites avec filter()", "Le résultat est affiché avec console.log()"],
    },
    hints: [
      "Chaque tâche est un objet : { texte: \"…\", faite: false } — la virgule sépare les propriétés.",
      "ajouter(texte) pousse { texte, faite: false } (raccourci de propriété).",
      "restantes() : taches.filter(t => !t.faite).length compte les tâches en cours.",
    ],
    xp: 50,
  },
  {
    slug: "pierre-feuille-ciseaux",
    title: "Pierre-feuille-ciseaux",
    language: "Python",
    execEngine: "python",
    difficulty: "Intermédiaire",
    description: "Le jeu classique en Python : random.choice pour l'ordinateur, comparaisons if/elif et affichage du vainqueur.",
    instructionsMarkdown:
      "## Mission : pierre-feuille-ciseaux\n\n1. Crée une liste `choix = [\"pierre\", \"papier\", \"ciseaux\"]`.\n2. La fonction `ordinateur()` **retourne** `random.choice(choix)`.\n3. Écris `vainqueur(j1, j2)` qui retourne `\"egalite\"`, `\"j1\"` ou `\"j2\"` avec des `if/elif/else`.\n4. Affiche au moins un match avec `print`.\n\n> Logique : pierre bat ciseaux, ciseaux battent papier, papier bat pierre.",
    guide: {
      spec:
        "**Contexte :** les jeux de logique sont le meilleur entraînement aux conditions. Tu codes l'arbitre du tournoi pierre-feuille-ciseaux de la communauté NERUVO.\n\n**Objectif :** deux fonctions pures — le coup de l'ordinateur et l'arbitrage du match — testées par un affichage.\n\n**Livrables :**\n- la liste des 3 coups ;\n- `ordinateur()` sans paramètre qui retourne un coup aléatoire ;\n- `vainqueur(j1, j2)` qui retourne \"egalite\", \"j1\" ou \"j2\" ;\n- au moins un match affiché.",
      steps: [
        "Déclarer la liste `choix` avec les trois coups.",
        "Écrire `ordinateur()` : un simple `return random.choice(choix)`.",
        "Gérer d'abord l'égalité dans `vainqueur` : `if j1 == j2: return \"egalite\"`.",
        "Traiter les trois combinaisons gagnantes de j1 avec `or` dans un seul `if`.",
        "Terminer par `return \"j2\"` (si j1 n'a pas gagné).",
        "Afficher un match : coup de l'ordinateur + verdict.",
      ],
      architecture:
        "```\njeu\n├── choix = [pierre, papier, ciseaux]\n├── ordinateur() → random.choice(choix)\n├── vainqueur(j1, j2)\n│   ├── if j1 == j2 → \"egalite\"\n│   ├── if j1 gagnant (3 combinaisons) → \"j1\"\n│   └── sinon → \"j2\"\n└── print d'un match complet\n```",
      rubric: [
        "La liste des 3 coups est exacte (3 pts)",
        "ordinateur() retourne un coup aléatoire avec random.choice (3 pts)",
        "vainqueur() couvre egalite / j1 / j2 sans erreur de logique (5 pts)",
        "Un match complet est affiché avec print (3 pts)",
      ],
    },
    video: { id: "LamjAFnybo0", author: "Docstring", title: "APPRENDRE PYTHON DE A à Z" },
    starterCode: 'import random\n\nchoix = ["pierre", "papier", "ciseaux"]\n\n# def ordinateur(): return random.choice(choix)\n# def vainqueur(j1, j2): …\n# print du résultat d\'un match\n',
    solutionCode:
      'import random\n\nchoix = ["pierre", "papier", "ciseaux"]\n\ndef ordinateur():\n    return random.choice(choix)\n\ndef vainqueur(j1, j2):\n    if j1 == j2:\n        return "egalite"\n    if (j1 == "pierre" and j2 == "ciseaux") or (j1 == "ciseaux" and j2 == "papier") or (j1 == "papier" and j2 == "pierre"):\n        return "j1"\n    return "j2"\n\nprint("ordi :", ordinateur())\nprint(vainqueur("pierre", "ciseaux"))\n',
    validationRules: {
      patterns: ["import\\s+random", "\\[\\s*[\"']pierre[\"']\\s*,", "random\\.choice\\s*\\(", "def\\s+ordinateur", "def\\s+vainqueur", "return", "if", "print\\s*\\("],
      minLen: 120,
      checks: ["La liste des 3 coups est définie", "ordinateur() utilise random.choice", "vainqueur(j1, j2) compare avec if/elif", "Le vainqueur est retourné avec return", "Un match est affiché avec print()"],
    },
    hints: [
      "Gère d'abord l'égalité : if j1 == j2: return \"egalite\".",
      "Les 3 combinaisons gagnantes de j1 peuvent tenir dans un seul if avec or.",
      "Termine par return \"j2\" (sinon j1 a gagné).",
    ],
    xp: 50,
  },
];

export const BUILD_BY_SLUG: Record<string, BuildProject> = Object.fromEntries(BUILDS.map(b => [b.slug, b]));
