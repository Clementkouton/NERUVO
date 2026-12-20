// ============================================================
// /practice/packs — Packs d'Entraînement : séries thématiques
// (Variables, Boucles, Fonctions, Tableaux) composées des défis
// du catalogue. +5 XP bonus par défi, récompense unique,
// validation client + serveur (même moteur que /practice).
// ============================================================
import type { Metadata } from "next";
import {
  IconVariable,
  IconRepeat,
  IconMathFunction,
  IconTable,
  IconBolt,
  IconTarget,
  IconCircleCheck,
} from "@/lib/icons";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { PRACTICE_PACKS, packExercises } from "@/data/practice";
import { PracticeBoard } from "@/components/practice/practice-board";

export const metadata: Metadata = { title: "Packs d'Entraînement" };

const PACK_ICONS: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  variable: IconVariable,
  repeat: IconRepeat,
  function: IconMathFunction,
  table: IconTable,
};

export default async function PracticePacksPage() {
  const session = await getSession();
  if (!session) return null;

  const done = await prisma.bonusCompletion.findMany({
    where: { userId: session.id, kind: "practice" },
    select: { refSlug: true },
  });
  const doneSet = new Set(done.map(d => d.refSlug));

  const packs = PRACTICE_PACKS.map(p => {
    const exs = packExercises(p);
    return { pack: p, exercises: exs, doneCount: exs.filter(e => doneSet.has(e.slug)).length, xp: exs.reduce((s, e) => s + e.xp, 0) };
  });

  const totalExercises = packs.reduce((s, p) => s + p.exercises.length, 0);
  const totalDone = packs.reduce((s, p) => s + p.doneCount, 0);

  return (
    <div className="mx-auto max-w-7xl">
      {/* En-tête */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            <IconTarget size={24} className="text-accent" /> Packs d&apos;Entraînement
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-500 dark:text-slate-400">
            Séries thématiques pour muscler un concept à la fois. Chaque défi réussi rapporte{" "}
            <strong className="text-primary dark:text-accent">+5 XP bonus</strong> — mêmes règles que les
            défis rapides, récompense unique par défi.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="flex items-center gap-1.5 rounded-xl border-2 border-accent bg-accent-soft px-3 py-1.5 text-sm font-bold text-primary dark:bg-[#161F33] dark:text-accent">
            <IconBolt size={15} /> {packs.reduce((s, p) => s + p.xp, 0)} XP à gagner
          </span>
          <span className="flex items-center gap-1.5 rounded-xl border-2 border-slate-200 bg-white px-3 py-1.5 text-sm font-bold text-slate-700 dark:border-slate-700 dark:bg-[#161F33] dark:text-slate-200">
            <IconCircleCheck size={15} className="text-semantic-success" /> {totalDone}/{totalExercises} défis réussis
          </span>
        </div>
      </div>

      {/* Packs */}
      <div className="mt-6 space-y-8">
        {packs.map(({ pack, exercises, doneCount, xp }) => {
          const Icon = PACK_ICONS[pack.iconName] ?? IconTarget;
          const complete = doneCount === exercises.length;
          return (
            <section key={pack.slug} className="card-flat p-6" aria-label={`Pack ${pack.title}`}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-white dark:bg-accent dark:text-[#0A1D56]">
                    <Icon size={24} />
                  </span>
                  <div>
                    <h3 className="flex items-center gap-2 text-lg font-extrabold text-slate-900 dark:text-white">
                      Pack {pack.title}
                      {complete && (
                        <span className="flex items-center gap-1 rounded-lg bg-green-50 px-2 py-0.5 text-[11px] font-bold text-semantic-success dark:bg-green-950">
                          <IconCircleCheck size={13} /> Terminé !
                        </span>
                      )}
                    </h3>
                    <p className="mt-1 max-w-2xl text-sm text-slate-500 dark:text-slate-400">{pack.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-xs font-bold">
                  <span className="rounded-lg border-2 border-line-light bg-surface-subtle px-2.5 py-1 text-ink-muted dark:border-line-dark dark:bg-surface-dark">
                    {doneCount}/{exercises.length} réussis
                  </span>
                  <span className="rounded-lg border-2 border-accent bg-accent-soft px-2.5 py-1 text-primary dark:bg-[#161F33] dark:text-accent">
                    {xp} XP
                  </span>
                </div>
              </div>

              <div className="mt-5">
                <PracticeBoard doneSlugs={done.map(d => d.refSlug)} exercises={exercises} showFilter={false} />
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
