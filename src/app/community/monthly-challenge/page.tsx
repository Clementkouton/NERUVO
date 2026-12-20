// ============================================================
// /community/monthly-challenge — Défi du mois : thème tournant,
// compte à rebours jusqu'à la fin du mois, règles, récompense
// XP + badge exclusif et formulaire de soumission réel
// (modèle ChallengeSubmission, idempotent par mois).
// ============================================================
import type { Metadata } from "next";
import {
  IconCalendarMonth,
  IconTrophy,
  IconListCheck,
  IconBolt,
  IconClock,
} from "@/lib/icons";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { formatDate, monthKey, timeAgo } from "@/lib/time";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { ChallengeSubmit, Countdown } from "@/components/community/challenge-submit";
import { currentChallenge } from "@/data/challenge";

export const metadata: Metadata = { title: "Défi Mensuel" };

export const dynamic = "force-dynamic";

export default async function MonthlyChallengePage() {
  const session = await getSession();
  const challenge = currentChallenge();
  const key = monthKey();

  const my = session
    ? await prisma.challengeSubmission.findUnique({
        where: { userId_monthKey: { userId: session.id, monthKey: key } },
        select: { repoUrl: true, createdAt: true },
      })
    : null;

  const recent = await prisma.challengeSubmission.findMany({
    where: { monthKey: key },
    orderBy: { createdAt: "desc" },
    take: 8,
    include: { user: { select: { name: true, username: true } } },
  });

  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        {/* Bandeau défi */}
        <header className="card-flat overflow-hidden p-0">
          <div className="bg-primary px-6 py-8 text-white sm:px-8">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-accent">
              <IconCalendarMonth size={16} /> Défi de code du mois
            </p>
            <h1 className="mt-1.5 text-2xl font-extrabold sm:text-3xl">{challenge.theme}</h1>
            <p className="mt-1 text-sm font-semibold text-white/80">{challenge.tagline}</p>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-white/85">{challenge.description}</p>

            {/* Compte à rebours + récompense */}
            <div className="mt-5 flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-3">
                <IconClock size={20} className="text-accent" />
                <Countdown />
              </div>
              <span className="flex items-center gap-1.5 rounded-xl border-2 border-accent bg-accent px-3.5 py-2 text-sm font-extrabold text-primary">
                <IconBolt size={16} /> +{challenge.xpReward} XP
              </span>
              <span className="flex items-center gap-1.5 rounded-xl border-2 border-white/25 bg-white/10 px-3.5 py-2 text-sm font-extrabold text-white">
                <IconTrophy size={16} className="text-accent" /> Badge « {challenge.badgeName} »
              </span>
            </div>
          </div>
        </header>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.1fr]">
          {/* Règles + critères */}
          <div className="space-y-6">
            <section className="card-flat p-6">
              <h2 className="flex items-center gap-2 text-base font-extrabold text-ink-dark dark:text-ink-on-dark">
                <IconListCheck size={20} className="text-primary dark:text-accent" /> Règles
              </h2>
              <ul className="mt-3 space-y-2">
                {challenge.rules.map(r => (
                  <li key={r} className="flex items-start gap-2 text-sm leading-6 text-slate-700 dark:text-slate-300">
                    <span className="mt-2.5 h-2 w-2 shrink-0 rounded-full bg-accent" />
                    {r}
                  </li>
                ))}
              </ul>
            </section>

            <section className="card-flat p-6">
              <h2 className="flex items-center gap-2 text-base font-extrabold text-ink-dark dark:text-ink-on-dark">
                <IconTrophy size={20} className="text-primary dark:text-accent" /> Critères de réussite
              </h2>
              <ul className="mt-3 space-y-2">
                {challenge.criteria.map(c => (
                  <li key={c} className="flex items-start gap-2 text-sm leading-6 text-slate-700 dark:text-slate-300">
                    <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-accent-soft text-[10px] font-extrabold text-primary dark:bg-[#161F33] dark:text-accent">✓</span>
                    {c}
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {/* Soumission + participants */}
          <div className="space-y-6">
            <ChallengeSubmit
              authed={Boolean(session)}
              xpReward={challenge.xpReward}
              mySubmission={my ? { repoUrl: my.repoUrl, createdAtLabel: timeAgo(my.createdAt) } : null}
            />

            <section className="card-flat p-6">
              <h2 className="text-base font-extrabold text-ink-dark dark:text-ink-on-dark">
                Soumissions du mois ({recent.length})
              </h2>
              {recent.length === 0 ? (
                <p className="mt-3 text-sm font-semibold text-ink-muted">
                  Aucune soumission ce mois-ci — la première place t&apos;attend !
                </p>
              ) : (
                <ul className="mt-3 space-y-2.5">
                  {recent.map(s => (
                    <li key={s.id} className="flex items-center justify-between gap-3 rounded-xl border-2 border-line-light p-3 dark:border-line-dark">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-extrabold text-ink-dark dark:text-ink-on-dark">{s.user.name}</p>
                        <p className="truncate text-xs text-ink-muted">@{s.user.username} · {timeAgo(s.createdAt)}</p>
                      </div>
                      <a
                        href={s.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="shrink-0 rounded-lg border-2 border-line-light bg-surface-subtle px-2.5 py-1.5 text-xs font-bold text-primary transition-colors hover:border-accent dark:border-line-dark dark:bg-surface-dark dark:text-accent"
                      >
                        Dépôt
                      </a>
                    </li>
                  ))}
                </ul>
              )}
              <p className="mt-3 text-xs text-ink-muted">Fin du défi : {formatDate(new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0))} à 23:59.</p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
