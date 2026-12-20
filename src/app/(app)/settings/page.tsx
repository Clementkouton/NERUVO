import type { Metadata } from "next";
import {
  IconSettings,
  IconCrown,
  IconCreditCard,
  IconCircleCheck,
  IconClock,
} from "@/lib/icons";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { formatFCFA, PLAN_LIFETIME } from "@/lib/plans";

import { ProfileForm, PasswordForm } from "@/components/settings/settings-forms";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Paramètres" };

const STATUS_BADGE: Record<string, string> = {
  COMPLETED: "bg-green-50 text-semantic-success dark:bg-green-950",
  PENDING: "bg-amber-50 text-amber-700 dark:bg-[#161F33] dark:text-accent",
  FAILED: "bg-red-50 text-semantic-error dark:bg-red-950/50",
};

export default async function SettingsPage() {
  const session = await getSession();
  if (!session) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.id },
    select: {
      name: true, username: true, email: true, createdAt: true,
      isPro: true, proExpiresAt: true,
      payments: { orderBy: { createdAt: "desc" }, select: { id: true, reference: true, amount: true, currency: true, planType: true, status: true, createdAt: true, transactionId: true } },
    },
  });
  if (!user) return null;

  const proActive = user.isPro && (!user.proExpiresAt || user.proExpiresAt > new Date());

  return (
    <div className="mx-auto max-w-5xl">
      <div>
        <h2 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900 dark:text-white">
          <IconSettings size={24} className="text-accent" /> Paramètres du compte
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Profil, sécurité, abonnement et historique des paiements SasPay.
        </p>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        {/* Profil */}
        <section id="profil" className="scroll-mt-24 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]">
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Profil</h3>
          <p className="mt-0.5 mb-4 text-xs text-slate-500 dark:text-slate-400">
            Email : <strong className="text-slate-700 dark:text-slate-300">{user.email}</strong> · Membre depuis{" "}
            {user.createdAt.toLocaleDateString("fr-FR")}
          </p>
          <ProfileForm name={user.name} username={user.username} />
        </section>

        {/* Mot de passe */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]">
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Sécurité</h3>
          <p className="mt-0.5 mb-4 text-xs text-slate-500 dark:text-slate-400">
            Choisis un mot de passe d&apos;au moins 8 caractères, différent de l&apos;actuel.
          </p>
          <PasswordForm />
        </section>
      </div>

      {/* Abonnement */}
      <section className="mt-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
              <IconCrown size={18} className="text-accent" /> Abonnement
            </h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {proActive ? (
                <>
                  Plan <strong className="text-primary dark:text-accent">NERUVO Pro</strong> actif 👑
                  {user.proExpiresAt
                    ? ` — renouvellement / expiration le ${user.proExpiresAt.toLocaleDateString("fr-FR")}`
                    : " — accès à vie"}
                </>
              ) : (
                <>
                  Plan <strong>Explorateur</strong> (gratuit) — les 2 premiers chapitres de chaque parcours, Mentor IA
                  limité à 10 requêtes/jour.
                </>
              )}
            </p>
          </div>
          {!proActive && <Button href="/pricing" variant="accent">Passer Pro — {formatFCFA(5000)}/mois</Button>}
          {proActive && (
            <span className="flex items-center gap-1.5 rounded-lg bg-green-50 px-3 py-1.5 text-sm font-bold text-semantic-success dark:bg-green-950">
              <IconCircleCheck size={15} /> Actif
            </span>
          )}
        </div>
      </section>

      {/* Historique SasPay */}
      <section className="mt-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]">
        <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
          <IconCreditCard size={18} className="text-accent" /> Historique des paiements SasPay
        </h3>
        {user.payments.length === 0 ? (
          <p className="mt-3 rounded-xl border-2 border-dashed border-slate-200 p-5 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
            Aucun paiement enregistré. Les transactions SasPay apparaîtront ici automatiquement après confirmation du
            webhook ({formatFCFA(5000)} mensuel ou {formatFCFA(PLAN_LIFETIME)} à vie).
          </p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="pb-2 pr-3">Référence</th>
                  <th className="pb-2 pr-3">Plan</th>
                  <th className="pb-2 pr-3">Montant</th>
                  <th className="pb-2 pr-3">Statut</th>
                  <th className="pb-2 text-right">Date</th>
                </tr>
              </thead>
              <tbody>
                {user.payments.map(p => (
                  <tr key={p.id} className="border-b border-slate-100 last:border-0 dark:border-slate-800/60">
                    <td className="py-2.5 pr-3 font-mono text-xs font-bold text-slate-700 dark:text-slate-300">{p.reference}</td>
                    <td className="py-2.5 pr-3 text-slate-600 dark:text-slate-300">
                      {p.planType === "LIFETIME" ? "Pro à vie" : "Pro mensuel"}
                    </td>
                    <td className="py-2.5 pr-3 font-semibold text-slate-700 dark:text-slate-300">
                      {formatFCFA(p.amount)} {p.currency}
                    </td>
                    <td className="py-2.5 pr-3">
                      <span className={cn("flex w-fit items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold", STATUS_BADGE[p.status] ?? "")}>
                        {p.status === "COMPLETED" && <IconCircleCheck size={12} />}
                        {p.status === "PENDING" && <IconClock size={12} />}
                        {p.status === "COMPLETED" ? "Payé" : p.status === "PENDING" ? "En attente" : "Échoué"}
                      </span>
                    </td>
                    <td className="py-2.5 text-right text-slate-500 dark:text-slate-400">
                      {p.createdAt.toLocaleDateString("fr-FR")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
