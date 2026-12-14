import Link from "next/link";

const COLS = [
  {
    title: "Apprendre",
    links: [
      { href: "/courses", label: "Tous les parcours" },
      { href: "/courses/python", label: "Python" },
      { href: "/courses/javascript", label: "JavaScript" },
      { href: "/courses/sql", label: "SQL" },
    ],
  },
  {
    title: "Plateforme",
    links: [
      { href: "/pricing", label: "Tarifs" },
      { href: "/certificates", label: "Mes certificats" },
      { href: "/verify", label: "Vérifier un certificat" },
      { href: "/practice/packs", label: "Packs d'entraînement" },
    ],
  },
  {
    title: "Communauté",
    links: [
      { href: "/community", label: "Fil Communautaire" },
      { href: "/community/showcase", label: "Vitrine de Projets" },
      { href: "/community/monthly-challenge", label: "Défi Mensuel" },
      { href: "/community/30-nites", label: "#30NitesOfCode" },
      { href: "/blog", label: "Blog & Guides" },
    ],
  },
  {
    title: "Légal",
    links: [
      { href: "/terms", label: "Conditions d'utilisation" },
      { href: "/privacy", label: "Politique de confidentialité" },
      { href: "/pricing#paiement", label: "Paiement SasPay" },
      { href: "/leaderboard", label: "Classement XP" },
    ],
  },
];

/**
 * Footer — bascule proprement en mode sombre (fond #090D16) au lieu de
 * rester bloqué sur un fond blanc éblouissant. Zéro dégradé.
 */
export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-[#090D16] dark:text-slate-400">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1.2fr_1fr]">
        <div>
          {/* Logo responsive : version claire en mode clair, version sombre en mode sombre */}
          <span className="inline-flex items-center">
            {/* eslint-disable @next/next/no-img-element */}
            <img src="/images/logo-light.png" alt="NERUVO" width={128} height={33} className="block dark:hidden" />
            <img src="/images/logo-dark.png" alt="NERUVO" width={128} height={33} className="hidden dark:block" />
          </span>
          <p className="mt-4 max-w-xs text-sm leading-6">
            Apprends à coder par la pratique, guidé par un Mentor IA qui ne donne jamais la solution.
            26 parcours, exécution 100 % navigateur, certificats vérifiables.
          </p>
        </div>
        {COLS.map(col => (
          <div key={col.title}>
            <h4 className="text-sm font-bold uppercase tracking-wide text-primary dark:text-accent">{col.title}</h4>
            <ul className="mt-3 space-y-2">
              {col.links.map(l => (
                <li key={l.href + l.label}>
                  <Link href={l.href} className="text-sm transition-colors hover:text-primary dark:hover:text-accent">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-slate-200 px-4 py-5 text-center text-xs sm:px-6 dark:border-slate-800">
        © {new Date().getFullYear()} NERUVO — Structure pédagogique migrée de codedex.io · Paiements SasPay · Mentor IA par Groq
      </div>
    </footer>
  );
}
