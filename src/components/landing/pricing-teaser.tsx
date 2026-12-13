import { IconCheck, IconCrown, IconRocket } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";

const PLANS = [
  {
    name: "Explorateur",
    price: "0 FCFA",
    period: "pour toujours",
    icon: IconRocket,
    features: [
      "Les 2 premiers chapitres de chaque parcours",
      "Exécution Python / JS / SQL 100 % navigateur",
      "10 messages Mentor IA par jour",
      "XP, streak, badges et classement",
      "Certificats vérifiables NRV-XXXX-XXXX",
    ],
    cta: { href: "/register", label: "Créer mon compte" },
    highlight: false,
  },
  {
    name: "NERUVO Pro",
    price: "5 000 FCFA",
    period: "par mois — ou 25 000 FCFA à vie",
    icon: IconCrown,
    features: [
      "Tous les chapitres PRO débloqués (73 leçons avancées)",
      "Mentor IA illimité",
      "Projets guidés : Convertisseur FCFA, Carnet SQL, Jeu p5.js…",
      "Reçu SasPay et activation instantanée",
      "Support prioritaire par email",
    ],
    cta: { href: "/pricing", label: "Voir le tunnel SasPay" },
    highlight: true,
  },
];

export function PricingTeaser() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
      <div className="text-center">
        <h2 className="text-3xl font-extrabold text-primary dark:text-white">
          Des tarifs <span className="text-accent">simples</span>, pensés pour l&apos;Afrique francophone
        </h2>
        <p className="mt-3 text-ink-muted dark:text-ink-dark-muted">
          Paiement mobile money / carte via SasPay. Annulable à tout moment.
        </p>
      </div>
      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {PLANS.map(plan => (
          <div
            key={plan.name}
            className={
              plan.highlight
                ? "relative rounded-2xl border-2 border-accent bg-primary p-7 text-white"
                : "card-flat p-7"
            }
          >
            {plan.highlight && (
              <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-lg bg-accent px-3 py-1 text-xs font-extrabold text-primary">
                RECOMMANDÉ
              </span>
            )}
            <div className="flex items-center gap-3">
              <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${plan.highlight ? "bg-accent text-primary" : "bg-primary text-white"}`}>
                <plan.icon size={22} stroke={2} />
              </span>
              <div>
                <h3 className="text-lg font-extrabold">{plan.name}</h3>
                <p className={`text-xs ${plan.highlight ? "text-ink-on-dark/80" : "text-ink-muted"}`}>{plan.period}</p>
              </div>
            </div>
            <p className="mt-5">
              <span className="text-3xl font-extrabold">{plan.price}</span>
            </p>
            <ul className="mt-6 space-y-2.5">
              {plan.features.map(f => (
                <li key={f} className="flex items-start gap-2 text-sm leading-6">
                  <IconCheck size={16} className={`mt-1 shrink-0 ${plan.highlight ? "text-accent" : "text-semantic-success"}`} stroke={2.5} />
                  <span className={plan.highlight ? "text-ink-on-dark/90" : "text-ink-muted dark:text-ink-dark-muted"}>{f}</span>
                </li>
              ))}
            </ul>
            <Button
              href={plan.cta.href}
              variant={plan.highlight ? "accent" : "outline"}
              size="lg"
              className="mt-7 w-full"
            >
              {plan.cta.label}
            </Button>
          </div>
        ))}
      </div>
    </section>
  );
}
