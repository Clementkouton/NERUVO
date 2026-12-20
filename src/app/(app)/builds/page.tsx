import type { Metadata } from "next";
import {
  IconRocket,
  IconBolt,
  IconCircleCheck,
  IconArrowRight,
  IconListCheck,
  IconVideo,
} from "@/lib/icons";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { BUILDS } from "@/data/builds";

import { Chip } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Projets guidés" };

const LANG_BADGE: Record<string, string> = {
  Python: "bg-primary text-white dark:bg-accent dark:text-[#0A1D56]",
  JavaScript: "bg-amber-100 text-amber-900 dark:bg-[#161F33] dark:text-accent",
  SQL: "bg-sky-100 text-sky-900 dark:bg-[#161F33] dark:text-accent",
  "HTML/CSS": "bg-orange-100 text-orange-900 dark:bg-[#161F33] dark:text-accent",
};

export default async function BuildsPage() {
  const session = await getSession();
  if (!session) return null;

  // Projets déjà validés (une seule récompense par projet — @@unique)
  const done = await prisma.bonusCompletion.findMany({
    where: { userId: session.id, kind: "build" },
    select: { refSlug: true },
  });
  const doneSet = new Set(done.map(d => d.refSlug));
  const totalXp = BUILDS.reduce((s, b) => s + b.xp, 0);

  return (
    <div className="mx-auto max-w-7xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            <IconRocket size={24} className="text-accent" /> Projets guidés
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-500 dark:text-slate-400">
            Les projets complets de fin de parcours, exécutés dans l&apos;IDE 3 colonnes. Chaque projet validé
            rapporte <strong className="text-primary dark:text-accent">+50 XP</strong> (une seule fois) — soit{" "}
            {totalXp} XP au total.
          </p>
        </div>
        <Chip className="border-accent bg-accent-soft px-3 py-1.5 text-primary dark:bg-[#161F33] dark:text-accent">
          <IconBolt size={13} /> {doneSet.size}/{BUILDS.length} terminés
        </Chip>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {BUILDS.map(b => {
          const finished = doneSet.has(b.slug);
          return (
            <a
              key={b.slug}
              href={`/builds/${b.slug}`}
              className={cn(
                "group flex flex-col rounded-xl border p-5 transition-colors",
                finished
                  ? "border-semantic-success/60 bg-white dark:bg-[#111827]"
                  : "border-slate-200 bg-white hover:border-accent dark:border-slate-800 dark:bg-[#111827]"
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-white dark:bg-accent dark:text-[#0A1D56]">
                  <IconRocket size={21} />
                </span>
                {finished ? (
                  <span className="flex items-center gap-1 rounded-lg bg-green-50 px-2 py-1 text-[10.5px] font-bold text-green-700 dark:bg-green-950 dark:text-green-400">
                    <IconCircleCheck size={12} /> Terminé
                  </span>
                ) : (
                  <Chip className="border-accent bg-accent-soft text-primary dark:bg-[#161F33] dark:text-accent">+{b.xp} XP</Chip>
                )}
              </div>
              <h3 className="mt-3 text-base font-extrabold text-slate-900 dark:text-white">{b.title}</h3>
              <p className="mt-1 flex-1 text-sm leading-6 text-slate-500 dark:text-slate-400">{b.description}</p>
              <ul className="mt-3 space-y-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <li className="flex items-center gap-2">
                  <IconListCheck size={14} className="text-accent" /> {b.guide.steps.length} étapes guidées · grille d&apos;évaluation incluse
                </li>
                <li className="flex items-center gap-2">
                  <IconVideo size={14} className="text-accent" /> Vidéo FR : {b.video.author}
                </li>
              </ul>
              <div className="mt-4 flex items-center justify-between">
                <span className={cn("rounded-lg px-2.5 py-1 text-[11px] font-bold", LANG_BADGE[b.language] ?? "")}>{b.language}</span>
                <Chip>{b.difficulty}</Chip>
                <span className="flex items-center gap-1 text-xs font-bold text-primary transition-transform group-hover:translate-x-0.5 dark:text-accent">
                  Ouvrir <IconArrowRight size={13} />
                </span>
              </div>
            </a>
          );
        })}
      </div>
    </div>
  );
}
