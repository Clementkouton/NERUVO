/* ============================================================
 * NERUVO — Seed de l'espace Communauté (mega-menu Codédex)
 * scripts/seed-community.ts      Exécution : npm run seed:community
 *
 * Pipeline 100 % idempotent (upsert) :
 *   1. Comptes apprenants de démonstration (mêmes profils que le
 *      classement XP du catalogue — mots de passe ingénierés
 *      inconnaissables : personne ne peut se connecter dessus).
 *   2. Fil communautaire : publications + likes + commentaires réels.
 *   3. Vitrine de projets : projets publiés avec aperçu de code.
 *   4. Blog & Guides : 6 articles pédagogiques (markdown).
 *   5. Badges exclusifs « Défieur du Mois » et « 30 Nites Of Code ».
 * ============================================================ */

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

/* ---------- 1. Apprenants de démonstration ---------- */
const DEMO_USERS = [
  { username: "fatou_codes", name: "Fatou Ndiaye", xp: 4820, streak: 21 },
  { username: "kwame_dev", name: "Kwame Mensah", xp: 4310, streak: 18 },
  { username: "chenw", name: "Chen Wei", xp: 3980, streak: 12 },
  { username: "grace_a", name: "Grace Adeyemi", xp: 3560, streak: 15 },
  { username: "moussat", name: "Moussa Traoré", xp: 3120, streak: 9 },
  { username: "sofal", name: "Sofia Almeida", xp: 2740, streak: 7 },
  { username: "yassb", name: "Yassine Bouhaddou", xp: 2210, streak: 11 },
  { username: "nadiac", name: "Nadia Cherif", xp: 1890, streak: 5 },
  { username: "ous_c", name: "Ousmane Camara", xp: 1540, streak: 4 },
  { username: "aminad", name: "Aminata Diallo", xp: 640, streak: 3 },
];

// Secret ingénieré : aucun humain ne connaît ces mots de passe.
const DEMO_PASSWORD = bcrypt.hashSync(`demo-${Math.random()}-${Date.now()}`, 10);

/* ---------- 2. Fil communautaire ---------- */
const POSTS: { author: string; title: string; body: string; likes: string[]; comments: { author: string; body: string }[] }[] = [
  {
    author: "fatou_codes",
    title: "Mon premier programme Python qui calcule une moyenne !",
    body:
      "Après 12 leçons du parcours Python, je viens d'écrire ma première fonction qui calcule la moyenne d'une liste de notes.\n\nLe plus dur n'était pas le code, mais de comprendre pourquoi range(len(liste)) n'était pas la meilleure idée — une boucle for directe sur la liste est bien plus lisible. Le Mentor IA m'a guidée sans me donner la solution, exactement comme promis !",
    likes: ["kwame_dev", "chenw", "grace_a", "moussat", "sofal", "yassb", "nadiac"],
    comments: [
      { author: "kwame_dev", body: "Bravo Fatou ! Astuce : sum(notes) / len(notes) fait la même chose en une ligne 😉" },
      { author: "grace_a", body: "J'étais bloquée sur le même exercice hier, ton post m'a débloquée. Merci !" },
    ],
  },
  {
    author: "kwame_dev",
    title: "Semaine 3 du défi #30NitesOfCode : 21 jours d'affilée",
    body:
      "Vingt et un jours consécutifs de code, un vrai record personnel. La grille de 30 cases de la page #30NitesOfCode est très motivante : voir les cases se remplir en jaune donne un sentiment d'avancée incomparable.\n\nMon rituel : 20 minutes chaque soir après le dîner, une leçon ou un défi /practice. La régularité bat l'intensité.",
    likes: ["fatou_codes", "chenw", "yassb", "ous_c"],
    comments: [
      { author: "yassb", body: "Le rituel des 20 minutes, c'est exactement ce qui marche pour moi aussi." },
    ],
  },
  {
    author: "chenw",
    title: "Jointure SQL : j'ai enfin compris LEFT vs INNER",
    body:
      "Le parcours SQL m'a fait faire un déclic aujourd'hui. INNER JOIN ne garde que les correspondances, LEFT JOIN garde toutes les lignes de gauche même sans correspondance.\n\nExemple concret : lister TOUS les élèves même ceux qui n'ont jamais soumis de projet → LEFT JOIN. Lister seulement les élèves avec projet → INNER JOIN. Simple une fois qu'on le voit en vrai.",
    likes: ["fatou_codes", "grace_a", "moussat", "aminad"],
    comments: [
      { author: "fatou_codes", body: "Sauvegardé ! J'ai exactement cette leçon demain." },
      { author: "moussat", body: "Le prochain chapitre sur GROUP BY est encore meilleur." },
    ],
  },
  {
    author: "grace_a",
    title: "Projet final HTML/CSS : ma page portfolio est en ligne",
    body:
      "Terminé le parcours HTML puis CSS : mon portfolio (hero, section projets, formulaire de contact) est prêt et je l'ai publié dans la Vitrine de Projets.\n\nFlexbox reste mon point fort préféré : trois propriétés et tout se centre. Prochaine étape : le parcours JavaScript pour rendre la page interactive.",
    likes: ["sofal", "chenw", "nadiac", "ous_c", "kwame_dev"],
    comments: [
      { author: "sofal", body: "Vu ta vitrine, le choix des couleurs est très propre. Continue !" },
    ],
  },
  {
    author: "yassb",
    title: "Les arrow functions de JavaScript Intermédiaire m'ont débloqué",
    body:
      "Je bloquais sur map/filter/reduce depuis une semaine. Ce qui m'a aidé : réécrire chaque boucle for classique en arrow function, trois fois de suite. Maintenant je ne peux plus m'en passer.\n\nconst totaux = panier.map(a => a.prix * a.qte).reduce((s, p) => s + p, 0);",
    likes: ["chenw", "moussat"],
    comments: [
      { author: "chenw", body: "reduce() finit par devenir naturel, promis. Bon choix d'exercice." },
    ],
  },
  {
    author: "aminad",
    title: "Objectif : 100 XP cette semaine",
    body:
      "Débutante sur NERUVO (640 XP au compteur !). Objectif simple et mesurable : 100 XP d'ici dimanche, soit environ 7 leçons. Les défis /practice à +5 XP sont parfaits pour compléter une journée où je n'ai pas le temps d'une leçon complète.\n\nOn se retrouve dimanche pour le bilan !",
    likes: ["fatou_codes", "kwame_dev", "grace_a", "nadiac", "ous_c", "sofal"],
    comments: [
      { author: "fatou_codes", body: "Excellent objectif, et abonne-toi au défi mensuel aussi : 100 XP d'un coup ce mois-ci !" },
      { author: "nadiac", body: "Bienvenue Aminata ! Le fil communautaire est là pour les questions." },
    ],
  },
];

/* ---------- 3. Vitrine de projets ---------- */
const PROJECTS: { author: string; title: string; summary: string; language: string; code: string; sourceSlug?: string }[] = [
  {
    author: "Fatou Ndiaye",
    title: "Calculateur de moyenne",
    summary: "Fonction Python qui calcule la moyenne pondérée d'une liste de notes et affiche la mention.",
    language: "python",
    code: `def moyenne_ponderee(notes, coeffs):\n    total = 0\n    poids = 0\n    for i in range(len(notes)):\n        total += notes[i] * coeffs[i]\n        poids += coeffs[i]\n    return total / poids\n\nnotes = [14, 16, 11]\ncoeffs = [2, 1, 3]\nm = moyenne_ponderee(notes, coeffs)\nprint(f"Moyenne : {m:.2f}")\n\nif m >= 14:\n    print("Mention Bien")\nelif m >= 12:\n    print("Mention Assez Bien")\nelse:\n    print("Continue tes efforts !")`,
    sourceSlug: "moyenne-classes",
  },
  {
    author: "Kwame Mensah",
    title: "Pyramide d'étoiles animée",
    summary: "Boucles JavaScript imbriquées qui dessinent une pyramide, réutilisées dans le mini-jeu du hero.",
    language: "javascript",
    code: `function pyramide(hauteur) {\n  let resultat = "";\n  for (let i = 0; i < hauteur; i++) {\n    const espaces = " ".repeat(hauteur - i - 1);\n    const etoiles = "*".repeat(2 * i + 1);\n    resultat += espaces + etoiles + "\\n";\n  }\n  return resultat;\n}\n\nconsole.log(pyramide(5));\nconsole.log("Hauteur max testée :", pyramide(9).split("\\n").length, "lignes");`,
  },
  {
    author: "Grace Adeyemi",
    title: "Portfolio développeuse",
    summary: "Page HTML/CSS complète : hero, grille de projets en Flexbox et formulaire accessible.",
    language: "html",
    code: `<!DOCTYPE html>\n<html lang="fr">\n<head>\n  <meta charset="UTF-8">\n  <title>Grace — Portfolio</title>\n  <style>\n    body { font-family: sans-serif; margin: 0; background: #F4F6FA; }\n    header { background: #0A1D56; color: #fff; padding: 48px 24px; text-align: center; }\n    .projets { display: flex; gap: 16px; justify-content: center; padding: 32px; flex-wrap: wrap; }\n    .carte { background: #fff; border: 2px solid #DCE2EC; border-radius: 16px; padding: 20px; width: 220px; }\n  </style>\n</head>\n<body>\n  <header>\n    <h1>Grace Adeyemi</h1>\n    <p>Développeuse web en devenir</p>\n  </header>\n  <section class="projets">\n    <div class="carte"><h3>Todo List</h3><p>HTML + JS</p></div>\n    <div class="carte"><h3>Blog recettes</h3><p>CSS Grid</p></div>\n    <div class="carte"><h3>Météo</h3><p>API + fetch</p></div>\n  </section>\n</body>\n</html>`,
  },
  {
    author: "Chen Wei",
    title: "Rapport de ventes en SQL",
    summary: "Requêtes SQL : chiffre d'affaires par catégorie avec JOIN, GROUP BY et tri.",
    language: "sql",
    code: `SELECT c.nom AS categorie,\n       COUNT(*) AS nb_ventes,\n       SUM(v.montant) AS chiffre_affaires\nFROM ventes v\nINNER JOIN produits p ON v.produit_id = p.id\nINNER JOIN categories c ON p.categorie_id = c.id\nWHERE v.date_vente >= '2026-01-01'\nGROUP BY c.nom\nORDER BY chiffre_affaires DESC\nLIMIT 10;`,
  },
  {
    author: "Sofia Almeida",
    title: "Todo List en JavaScript",
    summary: "Ajout, complétion et filtrage de tâches — manipulations de tableaux et de DOM.",
    language: "javascript",
    code: `const taches = [\n  { texte: "Réviser les boucles", fait: true },\n  { texte: "Terminer le projet CSS", fait: false },\n  { texte: "5 défis /practice", fait: false },\n];\n\nfunction ajouter(texte) {\n  taches.push({ texte, fait: false });\n}\n\nfunction basculer(index) {\n  taches[index].fait = !taches[index].fait;\n}\n\nfunction restantes() {\n  return taches.filter(t => !t.fait).length;\n}\n\najouter("Rejoindre le défi mensuel");\nbasculer(0);\nconsole.log("Tâches restantes :", restantes());\ntaches.forEach(t => console.log(t.fait ? "[x]" : "[ ]", t.texte));`,
  },
  {
    author: "Moussa Traoré",
    title: "Convertisseur FCFA → EUR",
    summary: "Petit utilitaire Python : convertit un montant en FCFA vers EUR avec taux paramétrable.",
    language: "python",
    code: `TAUX_EUR = 0.00152  # 1 FCFA en EUR (exemple)\n\ndef fcfa_vers_eur(montant, taux=TAUX_EUR):\n    return round(montant * taux, 2)\n\ndef afficher(montant):\n    eur = fcfa_vers_eur(montant)\n    print(f"{montant} FCFA = {eur} EUR")\n\nfor montant in [1000, 5000, 25000, 100000]:\n    afficher(montant)`,
  },
];

/* ---------- 4. Blog & Guides ---------- */
const BLOG = [
  {
    slug: "apprendre-a-coder-2027",
    title: "Apprendre à coder en 2027 : la méthode des petites victoires",
    excerpt:
      "15 minutes par jour battent 5 heures le dimanche. Pourquoi la régularité est la variable n°1 de la réussite en programmation — et comment la plateforme la récompense.",
    category: "Méthode",
    readMinutes: 6,
    author: "Équipe NERUVO",
    content: `## Pourquoi la régularité bat l'intensité

Les données d'apprentissage sont sans appel : les apprenants qui codent **15 à 20 minutes chaque jour** terminent 3 à 4 fois plus de parcours que ceux qui accumulent de longues sessions espacées. La raison est neurologique : la consolidation de la mémoire procédurale — celle qui rend l'écriture de code « naturelle » — se produit entre les sessions, pendant le sommeil.

## Le système d'XP est conçu pour ça

Sur NERUVO, chaque mécanique pousse vers la régularité :

- **15 XP par leçon** : une leçon complète = une victoire courte et mesurable.
- **+5 XP par défi /practice** : même sans temps pour une leçon, un mini-exercice maintient la série.
- **+50 XP par projet guidé** : la récompense des jalons ambitieux.
- **Streak et grille #30NitesOfCode** : la visualisation de l'engagement crée une aversion saine à la rupture de chaîne.

## Protocole recommandé : le « 20 minutes NERUVO »

1. **Choisis un créneau fixe** (le matin avant l'école/travail fonctionne mieux que le soir).
2. **Une leçon OU un défi OU 10 lignes de projet** — jamais zéro.
3. **Ne rattrape jamais deux jours d'un coup** : si tu rates un jour, reprends avec un simple défi de 5 minutes.
4. **Publie ton avancée sur le fil communautaire chaque dimanche** : l'engagement public double le taux de complétion.

## La règle des 30 jours

Le défi #30NitesOfCode n'est pas un gadget : trente jours consécutifs suffisent pour transformer une intention en habitude. Au jour 21 — le fameux déclic — l'effort perçu chute brutalement. Ton seul travail est d'arriver au jour 21 sans casser la chaîne.`,
  },
  {
    slug: "python-debutant-erreurs",
    title: "5 erreurs de débutant en Python (et comment le Mentor IA t'aide à les corriger)",
    excerpt:
      "Indentation mélangée, confusion = et ==, mutation de liste en boucle… Tour d'horizon des pièges classiques et de la pédagogie socratique qui te fait trouver la réponse toi-même.",
    category: "Technique",
    readMinutes: 7,
    author: "Équipe NERUVO",
    content: `## 1. L'IndentationError « invisible »

Python délimite les blocs par l'indentation. Mélanger espaces et tabulations produit une erreur difficile à voir à l'œil nu. **Réflexe** : configure ton éditeur pour convertir les tabulations en 4 espaces. Dans l'IDE NERUVO, c'est le défaut.

## 2. Confondre \`=\` et \`==\`

\`=\` **affecte**, \`==\` **compare**. Écrire \`if reponse = "oui":\` déclenche une SyntaxError. Le Mentor IA ne corrigera jamais cette erreur à ta place : il te demandera « que fait le symbole = en Python, selon toi ? » — et 9 fois sur 10, tu corriges toi-même en 30 secondes.

## 3. Muter une liste pendant qu'on la parcourt

\`\`\`python
for item in ma_liste:
    if mauvais(item):
        ma_liste.remove(item)  # piège : saute des éléments
\`\`\`

La bonne approche : construire une nouvelle liste avec une compréhension :

\`\`\`python
ma_liste = [item for item in ma_liste if not mauvais(item)]
\`\`\`

## 4. Oublier le \`return\`

Une fonction sans \`return\` renvoie \`None\`. Si \`print()\` affiche le bon résultat mais que la suite du programme casse, cherche un \`return\` manquant — c'est l'erreur la plus fréquente dans les soumissions des premières leçons.

## 5. Copier-coller une solution sans la comprendre

C'est précisément ce que le Mentor IA refuse de te permettre : pas de solution complète, uniquement des questions guidées, des indices gradués et des contre-exemples. La frustration de 2 minutes est le prix de la compréhension durable.`,
  },
  {
    slug: "chatgpt-vs-mentor-socratique",
    title: "Pourquoi notre Mentor IA ne donne jamais la solution",
    excerpt:
      "ChatGPT résout ton exercice en 5 secondes — et ton cerveau n'apprend rien. Décryptage de la pédagogie socratique appliquée au mentorat de code par Groq.",
    category: "IA",
    readMinutes: 5,
    author: "Équipe NERUVO",
    content: `## Le paradoxe de l'aide instantanée

Une étude d'apprentissage souvent citée oppose deux groupes : un groupe avec accès à la solution directe, un groupe guidé par questions. Sur les exercices immédiats, le premier groupe va **deux fois plus vite**. Une semaine plus tard, sur le même type d'exercice sans aide, le résultat s'inverse : le groupe guidé retient significativement mieux.

## La méthode socratique, concrètement

Le Mentor NERUVO, propulsé par les modèles Groq (\`openai/gpt-oss-120b\` et repli automatique), suit quatre règles strictes :

1. **Ne jamais produire la solution complète** d'un exercice du catalogue.
2. **Poser une question diagnostic** avant toute réponse (« que renvoie len() sur une chaîne vide ? »).
3. **Donner des indices gradués** : orientation conceptuelle → pseudo-structure → micro-indice syntaxique.
4. **S'appuyer sur le contexte du cours** : la leçon en cours, les chapitres déjà validés et le niveau XP sont injectés dans le prompt système.

## Pourquoi Groq ?

La latence de premier token chez Groq est parmi les plus basses du marché — indispensable pour qu'un dialogue socratique reste fluide. Le registre de modèles gère le repli automatiquement : si le modèle principal est retiré ou saturé (404/429), la chaîne bascule sur \`openai/gpt-oss-20b\` puis \`qwen/qwen3.6-27b\` sans que tu ne voies rien.`,
  },
  {
    slug: "portfolio-developpeur-junior",
    title: "Construire un portfolio qui décroche un entretien (avec 3 projets seulement)",
    excerpt:
      "Pas besoin de 20 dépôts GitHub. Trois projets finis, documentés et testables valent mieux qu'une constellation de brouillons — mode d'emploi.",
    category: "Carrière",
    readMinutes: 8,
    author: "Équipe NERUVO",
    content: `## La règle des 3 projets finis

Les recruteurs juniors scannent un portfolio en **moins de 90 secondes**. Ce qu'ils cherchent : des projets **finis**, **déploiables** et **compréhensibles**. Trois projets qui remplissent ce contrat battent vingt dépôts abandonnés.

## Le trio gagnant

1. **Un projet de données** (Python/SQL) : montre que tu sais transformer une donnée brute en information — notre projet guidé « rapport de ventes SQL » est un excellent candidat.
2. **Une application interactive** (JavaScript) : Todo List, convertisseur, quiz — peu importe le sujet, l'important est une interface réactive propre.
3. **Une page vitrine** (HTML/CSS) : ton portfolio lui-même, soigné jusqu'au responsive.

## Documenter comme un pro

Chaque projet mérite un README en 5 sections : *problème*, *démo* (lien), *stack*, *captures*, *ce que j'ai appris*. La dernière section est celle qui fait la différence en entretien : elle transforme un exercice en récit d'apprentissage.

## Publier dans la Vitrine NERUVO

La Vitrine de Projets de la communauté est ton premier public : les retours y sont bienveillants et concrets. Publie, sollicite des critiques, itère — c'est exactement la boucle que tu répéteras en entreprise.`,
  },
  {
    slug: "sql-pas-mort",
    title: "SQL n'est pas mort : pourquoi c'est le meilleur 3e langage à apprendre",
    excerpt:
      "Toute application série repose sur une base de données. SQL est déclaratif, immédiatement gratifiant et présent dans chaque offre d'emploi data ou backend.",
    category: "Technique",
    readMinutes: 6,
    author: "Équipe NERUVO",
    content: `## Un langage déclaratif, pas impératif

En Python, tu décris **comment** faire. En SQL, tu décris **ce que tu veux** et le moteur de base décide du plan d'exécution. Ce changement de mentalité est précieux : il apprend à raisonner sur des ensembles de données plutôt que sur des instructions.

## La gratification immédiate

SELECT * FROM eleves; — et la table répond. Pas de compilation, pas de configuration : notre sandbox SQL (\`sql.js\`) exécute tes requêtes directement dans le navigateur sur une vraie base SQLite. Le parcours SQL de NERUVO est construit sur ce principe : chaque leçon interroge une base réelle avec des données d'une école fictive.

## Les quatre requêtes à maîtriser absolument

1. **Filtrer** : \`WHERE\` avec \`AND\`, \`OR\`, \`LIKE\`.
2. **Agréger** : \`GROUP BY\` + \`COUNT\`/\`SUM\`/\`AVG\`.
3. **Joindre** : \`INNER JOIN\` vs \`LEFT JOIN\` — le vrai déclic du parcours.
4. **Trier/limiter** : \`ORDER BY\` + \`LIMIT\` — le top-N est partout dans les rapports métier.

## Sur ton CV

SQL apparaît dans la majorité des offres data-analyst, backend et QA. C'est le complément naturel de Python (data science) ou de JavaScript (backend Node.js) — et le parcours complet tient en quelques heures de leçons gamifiées.`,
  },
  {
    slug: "gamification-serieux",
    title: "La gamification est-elle sérieuse ? Ce que dit la recherche",
    excerpt:
      "XP, badges, classements : gadgets ou leviers pédagogiques ? Revue des mécaniques de NERUVO à la lumière des travaux sur la motivation intrinsèque.",
    category: "Méthode",
    readMinutes: 5,
    author: "Équipe NERUVO",
    content: `## XP : une boucle de rétroaction immédiate

Le rôle premier de l'XP n'est pas la compétition mais la **rétroaction rapide** : chaque action utile (leçon 15 XP, défi 5 XP, projet 50 XP) produit une progression visible. Les travaux sur la motivation montrent que la perception de progrès est le premier facteur d'engagement durable.

## Badges : des jalons, pas des colliers

Un badge efficace marque une **compétence réelle** — « Maître Python » n'est attribué qu'à la fin du parcours complet. Un badge attribué pour se connecter 10 fois ne signifie rien. C'est pourquoi le badge du défi mensuel récompense un projet livré, pas une participation.

## Le classement : une source d'énergie à double tranchant

Bien conçu, le classement XP crée une émulation saine — surtout entre profils de niveau proche. Mal conçu, il démotive les débutants face aux vétérans. La réponse de NERUVO : le classement valorise aussi la **série de jours consécutifs**, qui est à la portée de tout le monde, indépendamment du niveau.

## La ligne rouge : ne jamais gamifier l'aide

Le Mentor IA socratique ne rapporte aucun XP et n'est pas classé : la compréhension n'est pas une compétition. La gamification récompense la pratique et la livraison — jamais la réception passive de réponses.`,
  },
];

/* ---------- 5. Badges exclusifs communautaire ---------- */
const EXTRA_BADGES = [
  { code: "monthly-challenger", name: "Défieur du Mois", description: "A soumis un projet au défi mensuel de code", iconName: "award" },
  { code: "nites-30", name: "30 Nites Of Code", description: "30 jours consécutifs de code validés", iconName: "flame" },
];

/* ---------- Orchestrateur idempotent ---------- */
async function main() {
  console.log("🌱 NERUVO — seed de l'espace Communauté");

  // 1. Utilisateurs démo (mots de passe ingénierés inconnaissables)
  const users: Record<string, string> = {};
  for (const u of DEMO_USERS) {
    const user = await prisma.user.upsert({
      where: { username: u.username },
      update: { name: u.name, xp: u.xp, streak: u.streak, level: Math.floor(u.xp / 200) + 1 },
      create: {
        username: u.username,
        name: u.name,
        email: `${u.username}@demo.neruvo.app`,
        passwordHash: DEMO_PASSWORD,
        xp: u.xp,
        level: Math.floor(u.xp / 200) + 1,
        streak: u.streak,
        lastActiveAt: new Date(),
      },
    });
    users[u.username] = user.id;
  }
  console.log(`   ✓ ${DEMO_USERS.length} apprenants de démonstration`);

  // 2. Fil communautaire (détection par le titre pour rester idempotent)
  for (const p of POSTS) {
    const existing = await prisma.communityPost.findFirst({
      where: { title: p.title, userId: users[p.author] },
      select: { id: true },
    });
    const post = existing
      ? await prisma.communityPost.findUniqueOrThrow({ where: { id: existing.id } })
      : await prisma.communityPost.create({
          data: { userId: users[p.author], title: p.title, body: p.body },
        });
    for (const liker of p.likes) {
      await prisma.postLike.upsert({
        where: { postId_userId: { postId: post.id, userId: users[liker] } },
        update: {},
        create: { postId: post.id, userId: users[liker] },
      });
    }
    for (const c of p.comments) {
      const already = await prisma.postComment.findFirst({
        where: { postId: post.id, userId: users[c.author], body: c.body },
        select: { id: true },
      });
      if (!already) {
        await prisma.postComment.create({ data: { postId: post.id, userId: users[c.author], body: c.body } });
      }
    }
  }
  console.log(`   ✓ ${POSTS.length} publications (+ likes + commentaires)`);

  // 3. Vitrine de projets (détection par titre + auteur)
  const authorByName: Record<string, string> = {};
  for (const u of DEMO_USERS) authorByName[u.name] = u.username;
  for (const proj of PROJECTS) {
    const userId = authorByName[proj.author] ? users[authorByName[proj.author]] : null;
    const already = await prisma.showcaseProject.findFirst({
      where: { title: proj.title, authorName: proj.author },
      select: { id: true },
    });
    if (!already) {
      await prisma.showcaseProject.create({
        data: {
          userId,
          authorName: proj.author,
          title: proj.title,
          summary: proj.summary,
          language: proj.language,
          code: proj.code,
          sourceSlug: proj.sourceSlug ?? null,
        },
      });
    }
  }
  console.log(`   ✓ ${PROJECTS.length} projets dans la Vitrine`);

  // 4. Blog & Guides
  for (const art of BLOG) {
    await prisma.blogPost.upsert({
      where: { slug: art.slug },
      update: { title: art.title, excerpt: art.excerpt, content: art.content, category: art.category, readMinutes: art.readMinutes, authorName: art.author },
      create: { slug: art.slug, title: art.title, excerpt: art.excerpt, content: art.content, category: art.category, readMinutes: art.readMinutes, authorName: art.author },
    });
  }
  console.log(`   ✓ ${BLOG.length} articles de blog`);

  // 5. Badges exclusifs
  for (const b of EXTRA_BADGES) {
    await prisma.badge.upsert({
      where: { code: b.code },
      update: { name: b.name, description: b.description },
      create: b,
    });
  }
  console.log(`   ✓ ${EXTRA_BADGES.length} badges exclusifs (Défieur du Mois, 30 Nites Of Code)`);

  console.log("\n✅ Seed communautaire terminé. Vérifie avec : npx prisma studio");
}

main()
  .catch((e) => { console.error("❌ Seed échoué :", e); process.exit(1); })
  .finally(() => prisma.$disconnect());
