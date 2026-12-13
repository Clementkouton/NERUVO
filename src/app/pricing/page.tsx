import type { Metadata } from "next";
import { getSession } from "@/lib/session";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Card, CardTitle } from "@/components/ui/card";
import { IconCheck, IconCrown, IconRocket, IconShieldCheck, IconBolt, IconCertificate } from "@tabler/icons-react";
import { CheckoutButton } from "@/components/pricing/checkout-button";
import { PLAN_PRICES } from "@/lib/saspay";
import { formatFCFA } from "@/lib/utils";

export const metadata: Metadata = { title: "Tarifs" };

const COMPARE = [
  { label: "Chapitres gratuits (2 premiers par parcours)", free: true, pro: true },
  { label: "73 leçons avancées + projets guidés", free: false, pro: true },
  { label: "Exécution Python / JS / SQL dans le navigateur", free: true, pro: true },
  { label: "Mentor IA Groq", free: "10 messages / jour", pro: "Illimité" },
  { label: "XP, streak, badges, classement", free: true, pro: true },
  { label: "Certificats vérifiables NRV-XXXX-XXXX", free: true, pro: true },
  { label: "Reçu et support prioritaire par email", free: false, pro: true },
];

function Check({ v }: { v: boolean | string }) {
  if (v === true) return <IconCheck size={17} className="text-semantic-success" stroke={2.5} />;
  if (v === false) return <span className="text-ink-muted">—</span>;
  return <span className="text-xs font-bold text-ink-muted">{v}</span>;
}

export default async function PricingPage() {
  const session = await getSession();
  const isPro = Boolean(session?.isPro);

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
        <div className="text-center">
          <h1 className="text-3xl font-extrabold text-primary dark:text-white">
            Tarifs <span className="text-accent">NERUVO</span>
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-ink-muted dark:text-ink-dark-muted">
            Paiement mobile money ou carte via <strong>SasPay</strong>. Activation instantanée par webhook signé
            HMAC-SHA256, reçu envoyé par email. Annulable à tout moment.
          </p>
        </div>

        {/* Tunnel en 3 étapes */}
        <div id="paiement" className="mx-auto mt-8 flex max-w-3xl items-center justify-center gap-3 text-xs font-bold">
          {["Tu choisis ton plan", "SasPay (mobile money / carte)", "Pro activé + reçu email"].map((s, i) => (
            <div key={s} className="flex items-center gap-3">
              <span className="rounded-lg bg-primary px-2.5 py-1.5 text-white">Étape {i + 1}</span>
              <span className="text-ink-muted">{s}</span>
              {i < 2 && <span className="text-accent">→</span>}
            </div>
          ))}
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {/* Explorateur */}
          <Card className="p-7">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-white">
                <IconRocket size={22} stroke={2} />
              </span>
              <div>
                <CardTitle>Explorateur</CardTitle>
                <p className="text-xs text-ink-muted">gratuit pour toujours</p>
              </div>
            </div>
            <p className="mt-5 text-3xl font-extrabold">0 FCFA</p>
            <ul className="mt-6 space-y-2.5 text-sm">
              <li className="flex items-center gap-2"><IconCheck size={16} className="text-semantic-success" stroke={2.5} /> 2 premiers chapitres de chaque parcours</li>
              <li className="flex items-center gap-2"><IconCheck size={16} className="text-semantic-success" stroke={2.5} /> Tous les moteurs d&apos;exécution</li>
              <li className="flex items-center gap-2"><IconCheck size={16} className="text-semantic-success" stroke={2.5} /> Mentor IA : 10 messages / jour</li>
              <li className="flex items-center gap-2"><IconCheck size={16} className="text-semantic-success" stroke={2.5} /> Badges, XP et certificats</li>
            </ul>
            {session ? (
              <p className="mt-7 rounded-xl border-2 border-line-light bg-surface-subtle px-4 py-3 text-center text-sm font-bold text-ink-muted">
                {isPro ? "Tu es Pro 👑" : "Ton plan actuel"}
              </p>
            ) : (
              <a href="/register" className="mt-7 block rounded-xl border-2 border-primary bg-primary px-5 py-3.5 text-center text-sm font-bold text-white hover:bg-primary-hover">
                Créer mon compte gratuit
              </a>
            )}
          </Card>

          {/* Pro */}
          <div className="relative rounded-2xl border-2 border-accent bg-primary p-7 text-white">
            <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-lg bg-accent px-3 py-1 text-xs font-extrabold text-primary">
              RECOMMANDÉ
            </span>
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent text-primary">
                <IconCrown size={22} stroke={2} />
              </span>
              <div>
                <h2 className="text-lg font-extrabold">NERUVO Pro</h2>
                <p className="text-xs text-ink-on-dark/80">tout débloqué</p>
              </div>
            </div>
            <div className="mt-5 flex items-end gap-4">
              <p>
                <span className="text-3xl font-extrabold">{formatFCFA(PLAN_PRICES.MONTHLY)}</span>
                <span className="text-sm text-ink-on-dark/80"> / mois</span>
              </p>
              <p className="text-sm text-ink-on-dark/80">ou <strong className="text-accent">{formatFCFA(PLAN_PRICES.LIFETIME)}</strong> à vie</p>
            </div>
            <ul className="mt-6 space-y-2.5 text-sm text-ink-on-dark/90">
              <li className="flex items-center gap-2"><IconCheck size={16} className="text-accent" stroke={2.5} /> Les 73 leçons avancées + projets</li>
              <li className="flex items-center gap-2"><IconCheck size={16} className="text-accent" stroke={2.5} /> Mentor IA illimité</li>
              <li className="flex items-center gap-2"><IconCheck size={16} className="text-accent" stroke={2.5} /> Activation instantanée + reçu email</li>
              <li className="flex items-center gap-2"><IconCheck size={16} className="text-accent" stroke={2.5} /> Support prioritaire</li>
            </ul>
            <div className="mt-7 space-y-3">
              {session ? (
                <>
                  <CheckoutButton plan="MONTHLY" isPro={isPro} />
                  <CheckoutButton plan="LIFETIME" isPro={isPro} />
                </>
              ) : (
                <a href="/login?next=/pricing" className="block rounded-xl border-2 border-accent bg-accent px-5 py-3.5 text-center text-sm font-extrabold text-primary hover:bg-accent-hover hover:border-accent-hover">
                  Connecte-toi pour passer Pro
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Comparatif */}
        <Card className="mt-10 p-0" >
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b-2 border-line-light text-left dark:border-line-dark">
                <th className="px-6 py-4 font-extrabold">Fonctionnalité</th>
                <th className="px-4 py-4 text-center font-extrabold">Explorateur</th>
                <th className="px-4 py-4 text-center font-extrabold text-accent">Pro</th>
              </tr>
            </thead>
            <tbody>
              {COMPARE.map(r => (
                <tr key={r.label} className="border-b-2 border-line-light last:border-0 dark:border-line-dark">
                  <td className="px-6 py-3 font-semibold">{r.label}</td>
                  <td className="px-4 py-3 text-center"><Check v={r.free} /></td>
                  <td className="px-4 py-3 text-center"><Check v={r.pro} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        {/* Confiance */}
        <div id="conditions" className="mt-10 grid gap-4 md:grid-cols-3">
          <Card>
            <IconShieldCheck size={22} className="text-accent" />
            <h3 className="mt-2 font-extrabold">Webhook signé</h3>
            <p className="mt-1 text-sm leading-6 text-ink-muted dark:text-ink-dark-muted">
              Chaque confirmation SasPay est vérifiée par HMAC-SHA256 (comparaison à temps constant) et traitée de
              manière idempotente : aucun double déblocage, aucun double reçu.
            </p>
          </Card>
          <Card>
            <IconBolt size={22} className="text-accent" />
            <h3 className="mt-2 font-extrabold">Activation instantanée</h3>
            <p className="mt-1 text-sm leading-6 text-ink-muted dark:text-ink-dark-muted">
              Le statut Pro et sa date d&apos;expiration (30 jours pour le mensuel, illimité pour l&apos;accès à vie)
              sont écrits en PostgreSQL dès la confirmation du paiement.
            </p>
          </Card>
          <Card>
            <IconCertificate size={22} className="text-accent" />
            <h3 className="mt-2 font-extrabold">Certificats à vie</h3>
            <p className="mt-1 text-sm leading-6 text-ink-muted dark:text-ink-dark-muted">
              Tes certificats de fin de parcours restent vérifiables publiquement via leur code NRV-XXXX-XXXX, même
              après la fin de ton abonnement.
            </p>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
