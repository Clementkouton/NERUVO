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
    patterns: ["const\\s+pseudo\\s*=", "console\\.log\\s*\\(", "`[^`]*\\$\\{\\s*pseudo\\s*\\}[^`]*`"],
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
];

export const PRACTICE_LANGUAGES: PracticeLanguage[] = ["Python", "JavaScript", "SQL", "HTML/CSS"];

export const PRACTICE_BY_SLUG: Record<string, PracticeExercise> = Object.fromEntries(
  PRACTICE_EXERCISES.map(e => [e.slug, e])
);
