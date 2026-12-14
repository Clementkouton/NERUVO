// ============================================================
// NERUVO — Défis quotidiens /practice (mini-exercices bonus +5 XP)
// Validation par motifs regex, vérifiée côté client ET côté serveur
// (l'API /api/bonus/complete re-teste les patterns avant d'ajouter
// les XP — impossible de tricher via le réseau).
// ============================================================

export type PracticeLanguage = "Python" | "JavaScript" | "SQL" | "HTML/CSS";

export interface PracticeExercise {
  slug: string;
  title: string;
  language: PracticeLanguage;
  /** Consigne courte (affichée sur la carte). */
  prompt: string;
  /** Détail / exemple attendu (affiché quand le défi est ouvert). */
  detail: string;
  /** Code de départ prérempli dans la zone de réponse. */
  starter: string;
  /** Motifs regex que la réponse doit satisfaire (tous requis). */
  patterns: string[];
  /** Libellés des critères, alignés sur les patterns. */
  checks: string[];
  /** XP bonus (5 par défi). */
  xp: number;
}

export const PRACTICE_EXERCISES: PracticeExercise[] = [
  {
    slug: "py-print-variable",
    title: "Afficher une variable",
    language: "Python",
    prompt: "Crée une variable nom (ton prénom) puis affiche-la avec print().",
    detail: "Exemple de sortie attendue : Awa\nUtilise une variable nommée `nom` et `print(nom)`.",
    starter: "# Crée la variable nom puis affiche-la\n",
    patterns: ["nom\\s*=", "print\\s*\\("],
    checks: ["Une variable `nom` est définie", "`print()` est utilisé"],
    xp: 5,
  },
  {
    slug: "py-f-string",
    title: "F-string salutation",
    language: "Python",
    prompt: "Écris une f-string qui affiche « Bonjour X » où X est une variable prenom.",
    detail: "Une f-string s'écrit f\"...\" et interpole les variables entre accolades {prenom}.",
    starter: 'prenom = "Awa"\n# Affiche : Bonjour Awa\n',
    patterns: ['f["\']', "\\{\\s*prenom\\s*\\}", "print\\s*\\("],
    checks: ["Une f-string f\"…\" est utilisée", "La variable {prenom} est interpolée", "print() affiche le résultat"],
    xp: 5,
  },
  {
    slug: "py-for-loop",
    title: "Boucle 1 à 5",
    language: "Python",
    prompt: "Écris une boucle for qui affiche les nombres de 1 à 5 avec range().",
    detail: "range(1, 6) produit 1, 2, 3, 4, 5 — la borne de fin est exclue.",
    starter: "# Boucle de 1 à 5 inclus\n",
    patterns: ["for\\s+\\w+\\s+in\\s+range\\s*\\(\\s*1\\s*,", "print\\s*\\("],
    checks: ["Une boucle for avec range(1, …) est utilisée", "Chaque nombre est affiché avec print()"],
    xp: 5,
  },
  {
    slug: "py-def-function",
    title: "Fonction double",
    language: "Python",
    prompt: "Définis une fonction double(n) qui retourne n * 2.",
    detail: "Utilise def, un paramètre n et return. Exemple : double(4) → 8.",
    starter: "# def double(n) → n * 2\n",
    patterns: ["def\\s+double\\s*\\(\\s*n\\s*\\)", "return\\s+n\\s*\\*\\s*2"],
    checks: ["La fonction double(n) est définie avec def", "Elle retourne n * 2 avec return"],
    xp: 5,
  },
  {
    slug: "js-console-log",
    title: "Console salutation",
    language: "JavaScript",
    prompt: "Déclare une constante pseudo puis affiche `Salut, ${pseudo} !` avec console.log et un template literal.",
    detail: "Un template literal s'écrit avec des backticks `…` et interpole ${pseudo}.",
    starter: "// const pseudo = … puis console.log(`Salut, ${pseudo} !`)\n",
    patterns: ["const\\s+pseudo\\s*=", "console\\.log\\s*\\(", "`[^`]*\\$\\{\\s*prenom\\s*\\}[^`]*`"],
    checks: ["const pseudo est déclaré", "console.log() est utilisé", "Un template literal avec ${pseudo} est utilisé"],
    xp: 5,
  },
  {
    slug: "js-arrow-sum",
    title: "Fonction fléchée somme",
    language: "JavaScript",
    prompt: "Écris une fonction fléchée somme = (a, b) => … qui retourne a + b.",
    detail: "const somme = (a, b) => a + b; — pas besoin de return si tout tient sur une ligne.",
    starter: "// const somme = (a, b) => …\n",
    patterns: ["const\\s+somme\\s*=", "\\(\\s*a\\s*,\\s*b\\s*\\)\\s*=>", "a\\s*\\+\\s*b"],
    checks: ["const somme est déclaré", "La syntaxe fléchée (a, b) => est utilisée", "Le corps retourne a + b"],
    xp: 5,
  },
  {
    slug: "js-array-map",
    title: "Map sur un tableau",
    language: "JavaScript",
    prompt: "À partir du tableau noms fourni, crée longueurs via .map() qui contient la longueur de chaque nom.",
    detail: "noms.map(n => n.length) retourne [4, 5, …] — map transforme chaque élément.",
    starter: 'const noms = ["Awa", "Moussa", "Fatou"];\n// const longueurs = …\n',
    patterns: ["\\.map\\s*\\(", "\\.length"],
    checks: [".map() est appelé sur le tableau", "La longueur de chaque élément (.length) est calculée"],
    xp: 5,
  },
  {
    slug: "sql-select-where",
    title: "SELECT avec WHERE",
    language: "SQL",
    prompt: "Sur la table movies, sélectionne les titres (title) des films sortis après 2000.",
    detail: "SELECT title FROM movies WHERE year > 2000; — la colonne year existe dans la base NERUVO.",
    starter: "-- SELECT title FROM movies WHERE …\n",
    patterns: ["select\\s+title", "from\\s+movies", "where\\s+year\\s*>\\s*2000"],
    checks: ["SELECT title est écrit", "FROM movies cible la bonne table", "WHERE year > 2000 filtre les films récents"],
    xp: 5,
  },
  {
    slug: "sql-order-limit",
    title: "ORDER BY + LIMIT",
    language: "SQL",
    prompt: "Affiche les 3 films (title, year) les plus récents de la table movies.",
    detail: "ORDER BY year DESC trie du plus récent au plus ancien, LIMIT 3 garde 3 lignes.",
    starter: "-- SELECT title, year FROM movies ORDER BY … LIMIT …\n",
    patterns: ["order\\s+by\\s+year\\s+desc", "limit\\s+3", "select\\s+title\\s*,\\s*year"],
    checks: ["ORDER BY year DESC trie correctement", "LIMIT 3 limite le résultat", "title et year sont sélectionnés"],
    xp: 5,
  },
  {
    slug: "html-button",
    title: "Bouton HTML",
    language: "HTML/CSS",
    prompt: "Écris un bouton <button> avec la classe « cta » et le texte « Commencer ».",
    detail: "<button class=\"cta\">Commencer</button> — l'attribut class porte le nom de la classe CSS.",
    starter: "<!-- ton bouton ici -->\n",
    patterns: ["<button[^>]*class=[\"']cta[\"'][^>]*>", "Commencer", "</button>"],
    checks: ["Une balise <button> avec class=\"cta\" existe", "Le texte « Commencer » est présent", "La balise est correctement fermée"],
    xp: 5,
  },
  {
    slug: "css-color-property",
    title: "Règle CSS color",
    language: "HTML/CSS",
    prompt: "Écris une règle CSS : le sélecteur .cta passe color à #FFA500 et font-weight à bold.",
    detail: ".cta { color: #FFA500; font-weight: bold; } — chaque propriété se termine par un point-virgule.",
    starter: "/* .cta { … } */\n",
    patterns: ["\\.cta\\s*\\{", "color\\s*:\\s*(#FFA500|#ffa500|orange)", "font-weight\\s*:\\s*(bold|700)"],
    checks: ["Le sélecteur .cta est ciblé", "color vaut #FFA500", "font-weight vaut bold (ou 700)"],
    xp: 5,
  },
  {
    slug: "html-image-tag",
    title: "Image accessible",
    language: "HTML/CSS",
    prompt: "Écris une balise <img> avec un attribut src et un attribut alt descriptif.",
    detail: "<img src=\"logo.png\" alt=\"Logo NERUVO\"> — alt est indispensable pour l'accessibilité.",
    starter: "<!-- ton image ici -->\n",
    patterns: ["<img\\b[^>]*\\bsrc\\s*=", "<img\\b[^>]*\\balt\\s*=\\s*[\"'][^\"']{3,}[\"']", "/?>"],
    checks: ["Une balise <img> avec src existe", "Un attribut alt descriptif (3+ caractères) est présent", "La balise est bien formée"],
    xp: 5,
  },
  /* — Défis des packs d'entraînement (/practice/packs) — */
  {
    slug: "py-assign-types",
    title: "Deux variables, un affichage",
    language: "Python",
    prompt: "Crée les variables prenom (chaîne) et age (nombre) puis affiche-les avec une f-string.",
    detail: "prenom = \"Awa\" puis age = 21, et print(f\"{prenom} a {age} ans\").",
    starter: "# Crée prenom et age, puis affiche-les avec une f-string\n",
    patterns: ["prenom\\s*=\\s*[\"']", "age\\s*=\\s*\\d", "print\\s*\\(\\s*f[\"']", "\\{\\s*prenom\\s*\\}", "\\{\\s*age\\s*\\}"],
    checks: ["prenom est une chaîne définie", "age est un nombre défini", "Une f-string avec print() est utilisée", "{prenom} est interpolé", "{age} est interpolé"],
    xp: 5,
  },
  {
    slug: "py-if-else",
    title: "Majeur ou mineur",
    language: "Python",
    prompt: "Avec age défini, écris un if qui affiche « Majeur » si age >= 18, sinon « Mineur » (else).",
    detail: "Un bloc if/else : if age >= 18: … else: … — attention aux deux-points et à l'indentation.",
    starter: 'age = 21\n# if age >= 18 → "Majeur", sinon → "Mineur"\n',
    patterns: ["if\\s+age\\s*>=\\s*18\\s*:", "else\\s*:", "print\\s*\\(", "Majeur", "Mineur"],
    checks: ["if age >= 18: est écrit avec deux-points", "Un bloc else: existe", "print() est utilisé dans les deux branches", "La branche if affiche « Majeur »", "La branche else affiche « Mineur »"],
    xp: 5,
  },
  {
    slug: "js-let-const",
    title: "const et let",
    language: "JavaScript",
    prompt: "Déclare const pays = \"Sénégal\" et let compteur = 0, puis incrémente compteur de 1.",
    detail: "const pour une valeur fixe, let pour une valeur modifiable. compteur += 1 ou compteur++.",
    starter: '// const pays, let compteur = 0, puis +1\n',
    patterns: ["const\\s+pays\\s*=\\s*[\"']", "let\\s+compteur\\s*=\\s*0", "compteur\\s*(\\+=\\s*1|\\+\\+)"],
    checks: ["const pays est déclarée avec une chaîne", "let compteur vaut 0", "compteur est incrémenté de 1"],
    xp: 5,
  },
  {
    slug: "py-while-loop",
    title: "Boucle while",
    language: "Python",
    prompt: "Avec compteur = 0, écris une boucle while qui affiche les nombres de 0 à 4 en incrémentant compteur.",
    detail: "while compteur < 5: print(compteur) puis compteur += 1 — sans incrément, boucle infinie !",
    starter: "compteur = 0\n# affiche 0 à 4 avec while\n",
    patterns: ["while\\s+compteur\\s*<\\s*5\\s*:", "print\\s*\\(", "compteur\\s*(\\+=\\s*1|\\+=\\s*1|\\+\\+)"],
    checks: ["while compteur < 5: est écrit", "print() affiche la valeur", "compteur est incrémenté (+1)"],
    xp: 5,
  },
  {
    slug: "py-nested-loop",
    title: "Boucles imbriquées 3×3",
    language: "Python",
    prompt: "Écris deux boucles for imbriquées sur range(3) qui affichent les 9 combinaisons ligne/colonne.",
    detail: "for i in range(3): for j in range(3): print(i, j) — 3 × 3 = 9 affichages.",
    starter: "# boucle for dans une boucle for, range(3)\n",
    patterns: ["for\\s+\\w+\\s+in\\s+range\\s*\\(\\s*3\\s*\\)", "for\\s+\\w+\\s+in\\s+range\\s*\\(\\s*3\\s*\\)", "print\\s*\\("],
    checks: ["Une première boucle for range(3) existe", "Une seconde boucle for range(3) est imbriquée", "print() affiche la combinaison"],
    xp: 5,
  },
  {
    slug: "js-for-of",
    title: "Boucle for…of",
    language: "JavaScript",
    prompt: "Avec le tableau fruits fourni, utilise une boucle for (const fruit of fruits) pour afficher chaque fruit.",
    detail: "for (const fruit of fruits) { console.log(fruit); } — for…of parcourt les valeurs.",
    starter: 'const fruits = ["mangue", "banane", "papaye"];\n// affiche chaque fruit avec for…of\n',
    patterns: ["for\\s*\\(\\s*const\\s+\\w+\\s+of\\s+fruits\\s*\\)", "console\\.log\\s*\\("],
    checks: ["for (const … of fruits) est écrit", "console.log() affiche chaque fruit"],
    xp: 5,
  },
  {
    slug: "js-add-function",
    title: "Fonction ajouter(a, b)",
    language: "JavaScript",
    prompt: "Déclare function ajouter(a, b) qui retourne a + b, puis appelle-la avec ajouter(2, 3).",
    detail: "function ajouter(a, b) { return a + b; } puis console.log(ajouter(2, 3)) → 5.",
    starter: "// function ajouter(a, b) → a + b, puis appel ajouter(2, 3)\n",
    patterns: ["function\\s+ajouter\\s*\\(\\s*a\\s*,\\s*b\\s*\\)", "return\\s+a\\s*\\+\\s*b", "ajouter\\s*\\(\\s*2\\s*,\\s*3\\s*\\)"],
    checks: ["La fonction ajouter(a, b) est déclarée", "Elle retourne a + b", "Elle est appelée avec ajouter(2, 3)"],
    xp: 5,
  },
  {
    slug: "py-default-args",
    title: "Paramètre par défaut",
    language: "Python",
    prompt: "Définis saluer(nom, message=\"Bonjour\") qui retourne « message + ' ' + nom », puis appelle-la une fois sans message.",
    detail: "def saluer(nom, message=\"Bonjour\"): return f\"{message} {nom}\" — l'appel saluer(\"Awa\") utilise le défaut.",
    starter: "# def saluer(nom, message=\"Bonjour\") → retourne la salutation\n",
    patterns: ["def\\s+saluer\\s*\\(\\s*nom\\s*,\\s*message\\s*=\\s*[\"']Bonjour[\"']\\s*\\)", "return\\s+", "saluer\\s*\\(\\s*[\"'][^\"']+[\"']\\s*\\)"],
    checks: ["saluer(nom, message=\"Bonjour\") est définie", "Un return renvoie la salutation", "Un appel sans message (ex. saluer(\"Awa\")) existe"],
    xp: 5,
  },
  {
    slug: "py-list-sum",
    title: "Somme d'une liste",
    language: "Python",
    prompt: "Crée notes = [12, 15, 9, 18] puis affiche la somme (avec sum() ou une boucle for).",
    detail: "sum(notes) → 54, ou total = 0 puis for n in notes: total += n.",
    starter: "notes = [12, 15, 9, 18]\n# affiche la somme des notes\n",
    patterns: ["notes\\s*=\\s*\\[", "(sum\\s*\\(\\s*notes\\s*\\)|for\\s+\\w+\\s+in\\s+notes)", "print\\s*\\("],
    checks: ["La liste notes est créée", "sum(notes) ou une boucle for calcule la somme", "print() affiche le résultat"],
    xp: 5,
  },
  {
    slug: "js-array-filter",
    title: "Filter les notes ≥ 10",
    language: "JavaScript",
    prompt: "Avec notes = [8, 12, 15, 5, 17], crée reussies avec .filter() qui garde les notes >= 10, puis affiche-la.",
    detail: "notes.filter(n => n >= 10) retourne [12, 15, 17] — le prédicat garde les éléments vrais.",
    starter: "const notes = [8, 12, 15, 5, 17];\n// const reussies = … puis console.log(reussies)\n",
    patterns: ["\\.filter\\s*\\(", ">=\\s*10", "console\\.log\\s*\\("],
    checks: [".filter() est appelé sur notes", "Le seuil >= 10 est appliqué", "console.log() affiche le résultat"],
    xp: 5,
  },
  {
    slug: "js-array-reduce",
    title: "Reduce : total du panier",
    language: "JavaScript",
    prompt: "Avec prix = [1200, 500, 300], calcule total avec .reduce() qui additionne tout à partir de 0, puis affiche-le.",
    detail: "prix.reduce((somme, p) => somme + p, 0) → 2000 — l'accumulateur démarre à 0.",
    starter: "const prix = [1200, 500, 300];\n// const total = prix.reduce(…)\n",
    patterns: ["\\.reduce\\s*\\(", "=>\\s*\\w+\\s*\\+\\s*\\w+", ",\\s*0\\s*\\)", "console\\.log\\s*\\("],
    checks: [".reduce() est utilisé", "L'accumulateur additionne l'élément courant", "La valeur initiale 0 est fournie", "console.log() affiche le total"],
    xp: 5,
  },
  {
    slug: "py-list-index",
    title: "Premier et dernier",
    language: "Python",
    prompt: "Avec fruits = [\"mangue\", \"banane\", \"papaye\"], stocke premier = fruits[0] et dernier = fruits[-1], puis affiche-les.",
    detail: "L'index 0 est le premier élément, -1 le dernier — l'indexation négative est spécifique à Python.",
    starter: 'fruits = ["mangue", "banane", "papaye"]\n# premier = fruits[0], dernier = fruits[-1]\n',
    patterns: ["premier\\s*=\\s*fruits\\s*\\[\\s*0\\s*\\]", "dernier\\s*=\\s*fruits\\s*\\[\\s*-1\\s*\\]", "print\\s*\\("],
    checks: ["premier = fruits[0] est écrit", "dernier = fruits[-1] est écrit", "print() affiche les deux valeurs"],
    xp: 5,
  },
];

export const PRACTICE_LANGUAGES: PracticeLanguage[] = ["Python", "JavaScript", "SQL", "HTML/CSS"];

export const PRACTICE_BY_SLUG: Record<string, PracticeExercise> = Object.fromEntries(
  PRACTICE_EXERCISES.map(e => [e.slug, e])
);

/* ============================================================
// Packs d'Entraînement (/practice/packs) — séries thématiques
// composées des défis du catalogue (mêmes règles : +5 XP bonus,
// récompense unique par défi, validation côté serveur).
// ============================================================ */
export interface PracticePack {
  slug: string;
  title: string;
  description: string;
  iconName: string;
  /** Slugs des défis du pack, dans l'ordre recommandé. */
  exerciseSlugs: string[];
}

export const PRACTICE_PACKS: PracticePack[] = [
  {
    slug: "variables",
    title: "Variables",
    description: "Créer, nommer, afficher et comparer des valeurs : la base absolue de tout programme.",
    iconName: "variable",
    exerciseSlugs: ["py-print-variable", "py-f-string", "py-assign-types", "py-if-else", "js-let-const"],
  },
  {
    slug: "boucles",
    title: "Boucles",
    description: "for, while, imbriquées et for…of : répéter sans se répéter.",
    iconName: "repeat",
    exerciseSlugs: ["py-for-loop", "py-while-loop", "py-nested-loop", "js-for-of"],
  },
  {
    slug: "fonctions",
    title: "Fonctions",
    description: "Paramètres, return, valeurs par défaut et arrow functions : écrire du code réutilisable.",
    iconName: "function",
    exerciseSlugs: ["py-def-function", "js-add-function", "py-default-args", "js-arrow-sum"],
  },
  {
    slug: "tableaux",
    title: "Tableaux",
    description: "Indexation, somme, map, filter et reduce : manipuler des collections de données.",
    iconName: "table",
    exerciseSlugs: ["py-list-index", "py-list-sum", "js-array-map", "js-array-filter", "js-array-reduce"],
  },
];

export const PRACTICE_PACK_BY_SLUG: Record<string, PracticePack> = Object.fromEntries(
  PRACTICE_PACKS.map(p => [p.slug, p])
);

/** Exercices d'un pack, résolus depuis le catalogue. */
export function packExercises(pack: PracticePack): PracticeExercise[] {
  return pack.exerciseSlugs
    .map(slug => PRACTICE_BY_SLUG[slug])
    .filter((e): e is PracticeExercise => Boolean(e));
}
