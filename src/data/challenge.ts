// ============================================================
// NERUVO — Configuration du Défi Mensuel de code.
// Le thème tourne selon le mois calendaire (index = mois - 1).
// La récompense (100 XP + badge « Défieur du Mois ») est crédité
// une seule fois par utilisateur et par mois (ChallengeSubmission
// @@unique([userId, monthKey]) côté API).
// ============================================================

export interface MonthlyChallenge {
  theme: string;
  tagline: string;
  description: string;
  /** Règles affichées sur la page. */
  rules: string[];
  /** Critères de validation de la soumission. */
  criteria: string[];
  /** XP crédités à la première soumission valide du mois. */
  xpReward: number;
  badgeName: string;
}

export const CHALLENGE_XP = 100;
export const CHALLENGE_BADGE_CODE = "monthly-challenger";

const THEMES: Omit<MonthlyChallenge, "xpReward" | "badgeName">[] = [
  {
    theme: "Le Jeu du Nombre Secret",
    tagline: "Boucles, conditions et hasard",
    description:
      "Crée un jeu où l'ordinateur choisit un nombre entre 1 et 100, et le joueur doit le deviner en un minimum d'essais. Le programme donne des indices « plus grand » / « plus petit » et affiche le nombre d'essais final.",
    rules: [
      "Le projet doit être réalisé avec Python ou JavaScript.",
      "Le code doit tourner sans erreur dans l'IDE NERUVO ou sur ta machine.",
      "Un dépôt public (GitHub, GitLab ou Codeberg) doit permettre de vérifier le travail.",
      "Une soumission par utilisateur et par mois — choisis bien ton moment.",
    ],
    criteria: [
      "Génération aléatoire du nombre secret",
      "Boucle d'essais avec indices plus grand / plus petit",
      "Compteur d'essais affiché à la victoire",
      "Code commenté et nommage clair",
    ],
  },
  {
    theme: "Convertisseur Universel",
    tagline: "Fonctions, paramètres et retour",
    description:
      "Construis un convertisseur capable de traiter au moins trois familles d'unités (températures, devises FCFA/EUR, distances) avec des fonctions réutilisables et une interface claire.",
    rules: [
      "Le projet doit être réalisé avec Python ou JavaScript.",
      "Chaque conversion doit être une fonction distincte testée en console.",
      "Un dépôt public doit permettre de vérifier le travail.",
      "Une soumission par utilisateur et par mois.",
    ],
    criteria: [
      "Au moins 3 fonctions de conversion séparées",
      "Gestion des entrées invalides (ni crash ni NaN)",
      "Résultats arrondis proprement (2 décimales)",
      "README expliquant l'usage",
    ],
  },
  {
    theme: "Le Quiz de Connaissances",
    tagline: "Tableaux, score et interactivité",
    description:
      "Programme un quiz de 5 questions minimum : score cumulé, feedback immédiat par réponse et récapitulatif final avec le pourcentage de réussite.",
    rules: [
      "Le projet doit être réalisé avec JavaScript, Python ou SQL (base de quiz).",
      "Au moins 5 questions avec 3 choix chacune.",
      "Un dépôt public doit permettre de vérifier le travail.",
      "Une soumission par utilisateur et par mois.",
    ],
    criteria: [
      "Questions stockées dans une structure de données (tableau/objet/table)",
      "Score calculé dynamiquement",
      "Récapitulatif final avec pourcentage",
      "Possibilité de rejouer",
    ],
  },
  {
    theme: "L'Analyseur de Texte",
    tagline: "Chaînes, dictionnaires et statistiques",
    description:
      "Écris un programme qui analyse un paragraphe : nombre de mots, de phrases, mot le plus long, fréquence des 3 mots les plus utilisés et durée de lecture estimée.",
    rules: [
      "Le projet doit être réalisé avec Python ou JavaScript.",
      "Aucune bibliothèque externe : uniquement la bibliothèque standard.",
      "Un dépôt public doit permettre de vérifier le travail.",
      "Une soumission par utilisateur et par mois.",
    ],
    criteria: [
      "Comptage mots / phrases exact",
      "Top 3 des mots les plus fréquents",
      "Mot le plus long identifié",
      "Durée de lecture estimée (200 mots/min)",
    ],
  },
];

/** Le défi du mois courant (rotation par mois calendaire). */
export function currentChallenge(now = new Date()): MonthlyChallenge {
  const theme = THEMES[(now.getMonth() + now.getFullYear()) % THEMES.length];
  return { ...theme, xpReward: CHALLENGE_XP, badgeName: "Défieur du Mois" };
}
