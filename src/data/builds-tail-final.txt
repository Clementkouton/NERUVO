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
