// ============================================================
// NERUVO — Architecture de navigation façon Codédex (mega-menus).
// Données pures partagées par la Navbar desktop, l'accordéon mobile
// et la palette de recherche ⌘K.
// Les slugs correspondent EXACTEMENT aux parcours semés en base
// (prisma/catalog.json + scripts/scrape-and-seed-courses.ts) :
// aucun lien du méga-menu ne mène vers un 404.
// ============================================================

export interface CourseNavItem {
  label: string;
  slug: string;
  /** Badge jaune unie « PRO » (parcours réservés aux abonnés). */
  pro?: boolean;
}

export interface FeaturedCard {
  label: string;
  slug: string;
  description: string;
  iconName: string;
}

export interface MenuColumn {
  title: string;
  items: CourseNavItem[];
}

/* ---------- Menu 1 — Apprendre (méga-menu 4 colonnes) ---------- */

export const LEARN_FEATURED: FeaturedCard[] = [
  { label: "Python", slug: "python", description: "Le point de départ idéal : simple, puissant, partout.", iconName: "python" },
  { label: "SQL", slug: "sql", description: "Interroge de vraies bases de données avec SELECT et JOIN.", iconName: "database" },
];

export const LEARN_COLUMNS: MenuColumn[] = [
  {
    title: "Data Science & IA",
    items: [
      { label: "Python", slug: "python" },
      { label: "Python Intermédiaire", slug: "intermediate-python", pro: true },
      { label: "NumPy", slug: "numpy" },
      { label: "SQL", slug: "sql" },
      { label: "GenAI", slug: "gen-ai" },
      { label: "Pandas", slug: "pandas" },
      { label: "Matplotlib", slug: "matplotlib" },
      { label: "Machine Learning", slug: "machine-learning", pro: true },
    ],
  },
  {
    title: "Développement Web",
    items: [
      { label: "HTML", slug: "html" },
      { label: "CSS", slug: "css" },
      { label: "JavaScript", slug: "javascript" },
      { label: "JavaScript Intermédiaire", slug: "intermediate-javascript", pro: true },
      { label: "React", slug: "react" },
      { label: "Node.js", slug: "nodejs", pro: true },
      { label: "p5.js", slug: "p5js" },
    ],
  },
  {
    title: "Outils, Informatique & Jeux",
    items: [
      { label: "Command Line", slug: "command-line" },
      { label: "Git & GitHub", slug: "git" },
      { label: "GitHub Copilot", slug: "github-copilot" },
      { label: "UI/UX Design", slug: "ui-ux-design" },
      { label: "C++", slug: "cpp" },
      { label: "C#", slug: "c-sharp" },
      { label: "Java", slug: "java" },
      { label: "Structures de Données & Algorithmes", slug: "data-structures-and-algorithms", pro: true },
      { label: "Phaser", slug: "phaser" },
      { label: "Lua", slug: "lua" },
    ],
  },
];

/* ---------- Menu 2 — Pratiquer (dropdown structuré) ---------- */

export interface DropdownItem {
  title: string;
  href: string;
  description: string;
  icon: "target" | "layers";
}

export const PRACTICE_ITEMS: DropdownItem[] = [
  { title: "Défis Rapides", href: "/practice", description: "Exercices courts par langage, +5 XP bonus.", icon: "target" },
  { title: "Packs d'Entraînement", href: "/practice/packs", description: "Séries thématiques : Variables, Boucles, Fonctions, Tableaux.", icon: "layers" },
];

/* ---------- Menu 4 — Communauté (dropdown) ---------- */

export type CommunityIcon = "messages" | "trophy" | "presentation" | "calendar" | "flame" | "book";

export interface CommunityItem {
  title: string;
  href: string;
  description: string;
  icon: CommunityIcon;
}

export const COMMUNITY_ITEMS: CommunityItem[] = [
  { title: "Fil Communautaire", href: "/community", description: "Partage d'avancées et entraide entre apprenants.", icon: "messages" },
  { title: "Classement XP", href: "/leaderboard", description: "Podium et classement général des apprenants.", icon: "trophy" },
  { title: "Vitrine de Projets", href: "/community/showcase", description: "Meilleurs projets publiés par les élèves.", icon: "presentation" },
  { title: "Défi Mensuel", href: "/community/monthly-challenge", description: "Compétition de code du mois avec badge exclusif.", icon: "calendar" },
  { title: "#30NitesOfCode", href: "/community/30-nites", description: "Tracker d'engagement sur 30 jours consécutifs.", icon: "flame" },
  { title: "Blog & Guides", href: "/blog", description: "Articles techniques et conseils carrière.", icon: "book" },
];

/* ---------- Index plat pour la palette ⌘K ---------- */

export interface SearchItem {
  label: string;
  href: string;
  kind: "Parcours" | "Page";
  pro?: boolean;
}

export const SEARCH_INDEX: SearchItem[] = [
  ...LEARN_FEATURED.map<SearchItem>(c => ({ label: c.label, href: `/courses/${c.slug}`, kind: "Parcours" })),
  ...LEARN_COLUMNS.flatMap(col =>
    col.items.map<SearchItem>(i => ({ label: i.label, href: `/courses/${i.slug}`, kind: "Parcours", pro: i.pro }))
  ),
  { label: "Tous les parcours", href: "/courses", kind: "Page" },
  ...PRACTICE_ITEMS.map<SearchItem>(i => ({ label: i.title, href: i.href, kind: "Page" })),
  { label: "Projets guidés", href: "/builds", kind: "Page" },
  ...COMMUNITY_ITEMS.map<SearchItem>(i => ({ label: i.title, href: i.href, kind: "Page" })),
  { label: "Tarifs", href: "/pricing", kind: "Page" },
];
