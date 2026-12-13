import type { Metadata } from "next";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

export const metadata: Metadata = { title: "Politique de confidentialité" };

const SECTIONS: { title: string; body: string[] }[] = [
  {
    title: "1. Données collectées",
    body: [
      "NERUVO collecte le minimum nécessaire au fonctionnement : nom, pseudo, adresse email (compte et envoi transactionnel), mot de passe haché bcrypt (jamais en clair), progression pédagogique (leçons validées, code soumis), XP / niveaux / streaks / badges et historique de paiement SasPay (référence, montant, statut).",
      "Aucune donnée bancaire ne transite par nos serveurs : le paiement est traité intégralement par la passerelle SasPay, qui ne nous transmet que le statut et la référence de la transaction via un webhook signé.",
    ],
  },
  {
    title: "2. Finalités",
    body: [
      "Tes données servent uniquement à : authentifier tes sessions (JWT signé, cookie httpOnly valable 7 jours), sauvegarder ta progression et tes certificats, calculer le classement communautaire, envoyer les emails essentiels (bienvenue, réinitialisation de mot de passe, reçu Pro) et prévenir les abus (quota Mentor IA).",
      "Nous ne vendons pas tes données et ne les partageons pas avec des tiers à des fins publicitaires.",
    ],
  },
  {
    title: "3. Services tiers",
    body: [
      "Mentor IA : tes messages et le contexte de l'exercice (consigne, code, erreur console) sont transmis à l'API Groq pour générer les réponses socratiques. Évite de coller des informations personnelles sensibles dans le chat.",
      "Paiement : SasPay (Mobile Money / carte). Emails : envoi via SMTP Gmail transactionnel. Base de données : PostgreSQL hébergé (Neon ou équivalent, connexion chiffrée sslmode=require). Exécution du code : 100 % dans ton navigateur (Pyodide, sql.js, iframes sandboxées) — ton code n'est pas exécuté sur nos serveurs.",
    ],
  },
  {
    title: "4. Conservation et droits",
    body: [
      "Les données de compte sont conservées tant que le compte existe. Tu peux demander l'export ou la suppression définitive de tes données à bonjour@neruvo.app : traitement sous 30 jours, hors obligations légales (traçabilité des paiements).",
      "Tu disposes du droit d'accès, de rectification (directement dans /settings) et d'opposition. La réinitialisation de mot de passe utilise un token haché à usage unique, valable 1 heure.",
    ],
  },
  {
    title: "5. Cookies",
    body: [
      "NERUVO utilise un seul cookie strictement nécessaire : neruvo_session (httpOnly, SameSite=Lax), indispensable à la connexion. La préférence de thème (clair/sombre) est stockée localement dans ton navigateur (localStorage), jamais côté serveur.",
      "Aucun cookie publicitaire, aucun traceur analytique tiers n'est déposé. Dernière mise à jour : décembre 2026.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <h1 className="text-3xl font-extrabold text-primary dark:text-white">
          Politique de <span className="text-accent">confidentialité</span>
        </h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Ce que nous collectons, pourquoi, et comment tu gardes le contrôle de tes données.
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
