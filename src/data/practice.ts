// ============================================================
// NERUVO — Défis quotidiens /practice (mini-exercices bonus +5 XP)
// Validation par motifs regex, vérifiée côté client ET côté serveur
// (l'API /api/bonus/complete re-teste les patterns avant d'ajouter
// les XP — impossible de tricher via le réseau).
// ============================================================

export type PracticeLanguage = "Python" | "JavaScript" | "SQL" | "HTML/CSS";

/** Niveau de difficulté d'un défi — affiché sur la carte et filtrable sur /practice. */
export type PracticeDifficulty = "Facile" | "Moyen" | "Difficile";

export interface PracticeExercise {
  slug: string;
  title: string;
  language: PracticeLanguage;
  /**
   * Niveau de difficulté du défi :
   * - "Facile" : une seule notion, application directe et guidée ;
   * - "Moyen" : deux notions à combiner (ex. nettoyage puis comparaison) ;
   * - "Difficile" : plusieurs conditions ou agrégations à orchestrer soi-même.
   */
  difficulty: PracticeDifficulty;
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
    difficulty: "Facile",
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
    difficulty: "Facile",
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
    difficulty: "Facile",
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
    difficulty: "Facile",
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
    difficulty: "Facile",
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
    difficulty: "Facile",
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
    difficulty: "Moyen",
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
    difficulty: "Facile",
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
    difficulty: "Moyen",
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
    difficulty: "Facile",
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
    difficulty: "Moyen",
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
    difficulty: "Facile",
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
    difficulty: "Facile",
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
    difficulty: "Moyen",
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
    difficulty: "Facile",
    prompt: "Déclare const pays = \"Sénégal\" et let compteur = 0, puis incrémente compteur de 1.",
    detail: "const pour une valeur fixe, let pour une valeur modifiable. compteur += 1 ou compteur++.",
    starter: "// const pays, let compteur = 0, puis +1\n",
    patterns: ["const\\s+pays\\s*=\\s*[\"']", "let\\s+compteur\\s*=\\s*0", "compteur\\s*(\\+=\\s*1|\\+\\+)"],
    checks: ["const pays est déclarée avec une chaîne", "let compteur vaut 0", "compteur est incrémenté de 1"],
    xp: 5,
  },
  {
    slug: "py-while-loop",
    title: "Boucle while",
    language: "Python",
    difficulty: "Moyen",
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
    difficulty: "Moyen",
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
    difficulty: "Facile",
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
    difficulty: "Facile",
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
    difficulty: "Moyen",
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
    difficulty: "Facile",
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
    difficulty: "Moyen",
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
    difficulty: "Moyen",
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
    difficulty: "Facile",
    prompt: "Avec fruits = [\"mangue\", \"banane\", \"papaye\"], stocke premier = fruits[0] et dernier = fruits[-1], puis affiche-les.",
    detail: "L'index 0 est le premier élément, -1 le dernier — l'indexation négative est spécifique à Python.",
    starter: 'fruits = ["mangue", "banane", "papaye"]\n# premier = fruits[0], dernier = fruits[-1]\n',
    patterns: ["premier\\s*=\\s*fruits\\s*\\[\\s*0\\s*\\]", "dernier\\s*=\\s*fruits\\s*\\[\\s*-1\\s*\\]", "print\\s*\\("],
    checks: ["premier = fruits[0] est écrit", "dernier = fruits[-1] est écrit", "print() affiche les deux valeurs"],
    xp: 5,
  },
  /* — Défis progressifs et cas pratiques réels (3 Facile, 3 Moyen, 3 Difficile) — */
  {
    slug: "js-cart-sum",
    title: "Somme d'un panier",
    language: "JavaScript",
    difficulty: "Facile",
    prompt: "Additionne tous les prix du tableau panier dans la variable total, puis affiche le montant total du panier.",
    detail: "Parcours le tableau avec for…of et cumule chaque prix : total += prix. Ou d'un seul coup : panier.reduce((t, p) => t + p, 0).\nExemple de sortie attendue : 4850",
    starter: "const panier = [2500, 1200, 750, 400]; // prix en FCFA\nlet total = 0;\n// Parcours le panier, additionne chaque prix dans total,\n// puis affiche le total avec console.log()\n",
    patterns: ["(for\\s*\\(\\s*(const\\s+|let\\s+|var\\s+)?\\w+\\s+of\\s+panier|panier\\s*\\.\\s*reduce\\s*\\(|panier\\s*\\[)", "(total\\s*\\+=|total\\s*=\\s*total\\s*\\+|\\(\\s*\\w+\\s*,\\s*\\w+\\s*\\)\\s*=>\\s*\\w+\\s*\\+\\s*\\w+)", "console\\.log\\s*\\("],
    checks: ["Le tableau panier est parcouru (for…of, indexé ou .reduce())", "Les prix sont additionnés dans un total", "Le total est affiché avec console.log()"],
    xp: 5,
  },
  {
    slug: "py-capitalize-name",
    title: "Majuscule initiale",
    language: "Python",
    difficulty: "Facile",
    prompt: "Écris la fonction majuscule_initiale(nom) qui retourne le nom avec la première lettre en majuscule, puis vérifie-la sur les prénoms fournis.",
    detail: 'nom.capitalize() met la première lettre en majuscule et le reste en minuscule.\nExemples de sortie attendus : majuscule_initiale("awa") → Awa ; majuscule_initiale("MOUSSA") → Moussa',
    starter: 'prenoms_a_tester = ["awa", "MOUSSA", "fatou"]\n\n# Écris ici la fonction majuscule_initiale(nom),\n# puis la vérification ci-dessous affichera : Awa, Moussa, Fatou\nfor p in prenoms_a_tester:\n    print(majuscule_initiale(p))\n',
    patterns: ["def\\s+majuscule_initiale\\s*\\(", "\\.capitalize\\s*\\(\\s*\\)", "return\\s+"],
    checks: ["La fonction majuscule_initiale est définie avec def", "La méthode .capitalize() est utilisée", "Le résultat est renvoyé avec return"],
    xp: 5,
  },
  {
    slug: "sql-avg-by-genre",
    title: "Note moyenne par genre",
    language: "SQL",
    difficulty: "Facile",
    prompt: "Sur la table movies, affiche pour chaque genre (genre) la note moyenne des films : la colonne rating agrégée avec AVG et regroupée par genre.",
    detail: "AVG(rating) calcule la moyenne d'une colonne numérique et GROUP BY genre crée un groupe par genre.\nRequête attendue : SELECT genre, AVG(rating) FROM movies GROUP BY genre;\nExemple de sortie attendue : Action | 7.4 ; Animation | 7.9",
    starter: "-- Base movies(title, year, genre, rating)\n-- Objectif : pour chaque genre, la note moyenne (AVG) des films.\nSELECT genre, rating\nFROM movies;\n",
    patterns: ["select\\s+genre", "avg\\s*\\(\\s*rating\\s*\\)", "group\\s+by\\s+genre"],
    checks: ["Le genre est sélectionné (SELECT genre)", "AVG(rating) calcule la moyenne des notes", "GROUP BY genre regroupe les lignes par genre"],
    xp: 5,
  },
  {
    slug: "py-palindrome",
    title: "Palindrome",
    language: "Python",
    difficulty: "Moyen",
    prompt: "Écris la fonction est_palindrome(texte) qui retourne True si le mot se lit pareil dans les deux sens, en ignorant les majuscules et les minuscules.",
    detail: 'Deux étapes : 1) nettoyer avec texte.lower() ; 2) comparer le mot nettoyé à son inversion [::-1] (slicing).\nExemples de sortie attendus : est_palindrome("Kayak") → True ; est_palindrome("Ressasser") → True ; est_palindrome("bonjour") → False',
    starter: "# Vérification — la sortie attendue est : True, True, True, False\nprint(est_palindrome(\"Kayak\"))\nprint(est_palindrome(\"Ressasser\"))\nprint(est_palindrome(\"SOS\"))\nprint(est_palindrome(\"bonjour\"))\n",
    patterns: ["def\\s+est_palindrome\\s*\\(", "\\.lower\\s*\\(\\s*\\)", "(\\[::\\s*-1\\s*\\]|reversed\\s*\\()", "return\\s+"],
    checks: ["La fonction est_palindrome est définie avec def", "Le texte est nettoyé avec .lower()", "L'inversion du mot est calculée ([::-1] ou reversed)", "Le résultat True/False est renvoyé avec return"],
    xp: 5,
  },
  {
    slug: "js-inventory-search",
    title: "Recherche dans un inventaire",
    language: "JavaScript",
    difficulty: "Moyen",
    prompt: "Dans l'inventaire fourni, affiche le produit nommé « Clavier » retrouvé avec .find(), puis la liste des produits disponibles (stock > 0) filtrée avec .filter().",
    detail: '.find() retourne le premier objet qui satisfait la condition ; .filter() retourne tous les objets qui la satisfont.\nExemples de sortie attendus : { nom: "Clavier", prix: 3500, stock: 12 } puis les produits disponibles (Clavier et Écran)',
    starter: 'const inventaire = [\n  { nom: "Clavier", prix: 3500, stock: 12 },\n  { nom: "Souris", prix: 1500, stock: 0 },\n  { nom: "Écran", prix: 45000, stock: 3 },\n  { nom: "Câble USB-C", prix: 900, stock: 0 },\n];\n// 1. Retrouve et affiche le produit « Clavier » avec .find()\n// 2. Affiche la liste des produits disponibles (stock > 0) avec .filter()\n',
    patterns: ["\\.find\\s*\\(", "nom\\s*={2,3}\\s*[\"']Clavier[\"']", "\\.filter\\s*\\(", "stock\\s*>\\s*0", "console\\.log\\s*\\("],
    checks: [".find() retrouve le produit cherché", "La recherche cible le produit « Clavier »", ".filter() sélectionne les produits disponibles", "Le critère stock > 0 est appliqué", "Les résultats sont affichés avec console.log()"],
    xp: 5,
  },
  {
    slug: "sql-top3-rating",
    title: "Top 3 des films",
    language: "SQL",
    difficulty: "Moyen",
    prompt: "Construis le podium de la table movies : les 3 meilleurs films, affichés par titre (title) puis note (rating), triés de la meilleure note à la moins bonne.",
    detail: "ORDER BY rating DESC classe les notes du plus grand au plus petit et LIMIT 3 ne garde que le podium.\nRequête attendue : SELECT title, rating FROM movies ORDER BY rating DESC LIMIT 3;\nExemple de sortie attendue : Inception | 8.8 ; Interstellar | 8.7 ; Parasite | 8.6",
    starter: "-- Base movies(title, year, genre, rating)\n-- Objectif : le podium des 3 meilleures notes.\n-- Attention : cette version trie par année, corrige-la :\nSELECT title, rating\nFROM movies\nORDER BY year DESC;\n",
    patterns: ["select\\s+title\\s*,\\s*rating", "order\\s+by\\s+rating\\s+desc", "limit\\s+3"],
    checks: ["title et rating sont sélectionnés", "ORDER BY rating DESC trie par note décroissante", "LIMIT 3 garde les trois meilleurs"],
    xp: 5,
  },
  {
    slug: "py-fizzbuzz-bissap",
    title: "FizzBuzz bissap",
    language: "Python",
    difficulty: "Difficile",
    prompt: "De 1 à 15, affiche « BissapGingembre » si le nombre est multiple de 3 ET de 5, « Bissap » si multiple de 3, « Gingembre » si multiple de 5, sinon le nombre lui-même.",
    detail: "Boucle for + opérateur modulo % + conditions if/elif/else. Piège classique : teste le cas multiple de 3 ET de 5 (n % 15 == 0) AVANT les cas simples.\nExtrait de sortie attendue : 1, 2, Bissap, 4, Gingembre, …, 14, BissapGingembre",
    starter: "borne_max = 15\n\nfor n in range(1, borne_max + 1):\n    # Attention : teste le multiple de 3 ET de 5 AVANT les autres cas\n    print(n)\n",
    patterns: ["for\\s+\\w+\\s+in\\s+range\\s*\\(", "(n\\s*%\\s*15\\s*==\\s*0|n\\s*%\\s*3\\s*==\\s*0\\s+and\\s+n\\s*%\\s*5\\s*==\\s*0)", "%\\s*3\\s*==\\s*0", "%\\s*5\\s*==\\s*0", "Bissap", "Gingembre"],
    checks: ["Une boucle for avec range() parcourt les nombres", "Le cas multiple de 3 ET de 5 est traité en premier", "Le cas multiple de 3 est traité (n % 3 == 0)", "Le cas multiple de 5 est traité (n % 5 == 0)", "Le mot Bissap est affiché", "Le mot Gingembre est affiché"],
    xp: 5,
  },
  {
    slug: "js-sales-stats",
    title: "Statistiques de ventes",
    language: "JavaScript",
    difficulty: "Difficile",
    prompt: "À partir du tableau ventes fourni, calcule le total des ventes avec .reduce(), la moyenne (total divisé par le nombre de ventes) et la meilleure vente avec Math.max(...ventes), puis affiche les trois statistiques.",
    detail: "ventes.reduce((total, v) => total + v, 0) → 210000 ; la moyenne = total / ventes.length → 42000 ; Math.max(...ventes) → 70000.\nExemple de sortie attendue : Total : 210000 ; Moyenne : 42000 ; Meilleure vente : 70000",
    starter: "const ventes = [35000, 42000, 28000, 70000, 35000];\n\n// 1. total : la somme des ventes avec .reduce() → 210000\n// 2. moyenne : total divisé par ventes.length → 42000\n// 3. meilleureVente : Math.max(...ventes) → 70000\n// 4. Affiche les trois statistiques avec console.log()\n",
    patterns: ["\\.reduce\\s*\\(", ",\\s*0\\s*\\)", "ventes\\s*\\.\\s*length", "Math\\.max\\s*\\(\\s*\\.\\.\\.", "console\\.log\\s*\\("],
    checks: ["Le total est calculé avec .reduce()", "La valeur initiale 0 est fournie au reduce", "La moyenne divise le total par ventes.length", "Math.max(...ventes) trouve la meilleure vente", "Les statistiques sont affichées avec console.log()"],
    xp: 5,
  },
  {
    slug: "sql-having-ranking",
    title: "Classement par catégorie",
    language: "SQL",
    difficulty: "Difficile",
    prompt: "Classe les genres de la table movies : compte les films de chaque genre avec COUNT(*), garde uniquement les genres qui comptent plus de 2 films (HAVING) et trie du genre le plus fourni au moins fourni.",
    detail: "HAVING filtre les groupes APRÈS l'agrégation, là où WHERE filtre les lignes AVANT — c'est la clé de ce défi.\nRequête attendue : SELECT genre, COUNT(*) FROM movies GROUP BY genre HAVING COUNT(*) > 2 ORDER BY COUNT(*) DESC;\nExemple de sortie attendue : Action | 5 ; Comédie | 3",
    starter: "-- Base movies(title, year, genre, rating)\n-- Objectif : les genres qui comptent PLUS de 2 films,\n-- triés du genre le plus fourni au moins fourni.\n-- Rappel : WHERE filtre les lignes, HAVING filtre les groupes.\nSELECT genre, COUNT(*)\nFROM movies\nGROUP BY genre;\n",
    patterns: ["count\\s*\\(\\s*\\*\\s*\\)", "group\\s+by\\s+genre", "having\\s+count\\s*\\(\\s*\\*\\s*\\)\\s*(>\\s*2|>=\\s*3)", "order\\s+by\\s+count\\s*\\(\\s*\\*\\s*\\)\\s*desc"],
    checks: ["COUNT(*) compte les films de chaque genre", "GROUP BY genre regroupe par catégorie", "HAVING filtre les groupes (plus de 2 films)", "ORDER BY COUNT(*) DESC trie du plus fourni au moins fourni"],
    xp: 5,
  },
];

export const PRACTICE_LANGUAGES: PracticeLanguage[] = ["Python", "JavaScript", "SQL", "HTML/CSS"];

/** Niveaux de difficulté proposés dans les filtres de /practice. */
export const PRACTICE_DIFFICULTIES: PracticeDifficulty[] = ["Facile", "Moyen", "Difficile"];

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
