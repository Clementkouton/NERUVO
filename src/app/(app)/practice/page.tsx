import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { PRACTICE_EXERCISES } from "@/data/practice";
import { PracticeBoard } from "@/components/practice/practice-board";
import { IconTarget, IconBolt } from "@tabler/icons-react";

export const metadata: Metadata = { title: "Pratique & Défis" };

export default async function PracticePage() {
  const session = await getSession();
  if (!session) return null;

  const done = await prisma.bonusCompletion.findMany({
    where: { userId: session.id, kind: "practice" },
    select: { refSlug: true },
  });
  const totalXp = PRACTICE_EXERCISES.reduce((s, e) => s + e.xp, 0);

  return (
    <div className="mx-auto max-w-7xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            <IconTarget size={24} className="text-accent" /> Pratique &amp; Défis
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-500 dark:text-slate-400">
            Mini-exercices rapides filtrables par langage. Chaque défi réussi rapporte{" "}
            <strong className="text-primary dark:text-accent">+5 XP bonus</strong> — réponses vérifiées côté serveur,
            récompense unique par défi.
          </p>
        </div>
        <span className="flex items-center gap-1.5 rounded-xl border-2 border-accent bg-accent-soft px-3 py-1.5 text-sm font-bold text-primary dark:bg-[#161F33] dark:text-accent">
          <IconBolt size={15} /> {totalXp} XP à gagner
        </span>
      </div>

      <div className="mt-6">
        <PracticeBoard doneSlugs={done.map(d => d.refSlug)} />
      </div>
    </div>
  );
}
