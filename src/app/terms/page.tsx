import type { Metadata } from "next";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

export const metadata: Metadata = { title: "Conditions d'utilisation" };

const SECTIONS: { title: string; body: string[] }[] = [
  {
    title: "1. Objet de la plateforme",
    body: [
      "NERUVO est une plateforme d'apprentissage gamifiée du code : parcours interactifs (Python, JavaScript, SQL, HTML/CSS…), exécution 100 % dans le navigateur, Mentor IA socratique et certificats vérifiables. Les présentes conditions encadrent l'accès et l'utilisation du service proposé au public francophone.",
      "La structure pédagogique des parcours est inspirée du catalogue public de codedex.io et enrichie en français par l'équipe NERUVO ; les contenus originaux (consignes, explications, exercices corrigés) sont réécrits et ne reproduisent aucun matériel propriétaire.",
    ],
  },
  {
    title: "2. Compte utilisateur",
    body: [
      "La création d'un compte (plan Explorateur, gratuit) suppose une adresse email valide et un pseudo conforme : lettres, chiffres et tirets uniquement. Tu es responsable de la confidentialité de ton mot de passe ; NERUVO ne le stocke jamais en clair (hachage bcrypt, coût 10).",
      "Un seul compte par personne. Les pseudos inappropriés, l'usurpation d'identité et la triche dans le classement (scripts automatisés, multi-comptes) entraînent la suspension du compte sans remboursement.",
    ],
  },
  {
    title: "3. Plan Explorateur et plan Pro",
    body: [
      "Le plan Explorateur donne accès aux 2 premiers chapitres de chaque parcours, à 10 requêtes de Mentor IA par jour et à tous les défis de pratique. Le plan Pro (mensuel : 5 000 FCFA, ou à vie : 25 000 FCFA) débloque tous les chapitres, le Mentor IA illimité et le support prioritaire.",
      "Le paiement transite par la passerelle SasPay (Mobile Money / carte) ; NERUVO ne manipule jamais tes données bancaires. L'activation du plan Pro est confirmée par email (reçu Gmail transactionnel) après validation du webhook SasPay.",
    ],
  },
  {
    title: "4. XP, niveaux, badges et certificats",
    body: [
      "Les XP (15 par leçon, +5 par défi de pratique, +50 par projet guidé), les niveaux (1 niveau / 200 XP), les streaks et les badges sont des éléments de gamification sans valeur monétaire ni transférable.",
      "Un certificat NERUVO (code NRV-XXXX-XXXX) est émis lorsqu'un parcours est terminé à 100 %. Il est vérifiable publiquement via la page /verify/<code> et reste consultable tant que le service existe.",
    ],
  },
  {
    title: "5. Mentor IA (Groq)",
    body: [
      "Le Mentor IA s'appuie sur les modèles Groq et suit une règle socratique stricte : il guide sans jamais fournir la solution complète d'un exercice. Ses réponses peuvent contenir des imprécisions : c'est un aide-apprentissage, pas une oracle — vérifie toujours ta logique.",
      "Il est interdit d'utiliser le Mentor IA ou l'IDE pour produire, héberger ou diffuser des contenus illégaux, malveillants ou portant atteinte aux droits de tiers.",
    ],
  },
  {
    title: "6. Propriété intellectuelle et responsabilité",
    body: [
      "La marque NERUVO, le design de la plateforme et les contenus pédagogiques réécrits demeurent la propriété de leurs auteurs. Le code que tu écris dans l'IDE reste le tien ; il est stocké uniquement pour sauvegarder ta progression.",
      "Le service est fourni « en l'état ». Nous garantissons nos meilleurs efforts de disponibilité, sans engagement d'exclusivité ni de continuité absolue (maintenance, évolution des modèles IA, interruptions de la passerelle de paiement).",
    ],
  },
  {
    title: "7. Contact",
    body: [
      "Pour toute question sur ces conditions : bonjour@neruvo.app. Dernière mise à jour : décembre 2026.",
    ],
  },
];

export default function TermsPage() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <h1 className="text-3xl font-extrabold text-primary dark:text-white">
          Conditions d&apos;<span className="text-accent">utilisation</span>
        </h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Les règles du jeu : compte, plans, XP, certificats et Mentor IA. En créant un compte, tu acceptes ces
          conditions.
        </p>
        <div className="mt-8 space-y-6">
          {SECTIONS.map(s => (
            <section key={s.title} className="card-flat p-6">
              <h2 className="text-lg font-extrabold text-primary dark:text-accent">{s.title}</h2>
              {s.body.map((p, i) => (
                <p key={i} className="mt-3 text-sm leading-7 text-slate-600 dark:text-slate-300">
                  {p}
                </p>
              ))}
            </section>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
