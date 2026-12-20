// ============================================================
// NERUVO — Section « Builds » de la landing : projets concrets
// guidés étape par étape (cahier des charges, architecture,
// grille d'évaluation) tirés de src/data/builds.ts.
// ============================================================
import Link from "next/link";
import {
  IconRocket,
  IconBolt,
  IconListCheck,
  IconArrowRight,
  IconVideo,
} from "@/lib/icons";
import { BUILDS } from "@/data/builds";

import { Chip } from "@/components/ui/card";

const FEATURED = BUILDS.slice(0, 3);

export function BuildsSection() {
  const totalXp = BUILDS.reduce((s, b) => s + b.xp, 0);
  return (
    <section className="border-b-2 border-line-light bg-surface-light dark:border-line-dark dark:bg-[#0B1120]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="flex items-center gap-2 text-sm font-extrabold text-accent">
              <IconRocket size={18} /> Projets concrets — les « Builds »
            </p>
            <h2 className="mt-2 text-3xl font-extrabold text-primary dark:text-white">
              Construis de vrais projets, pas des exercices jetables
            </h2>
            <p className="mt-3 leading-7 text-ink-muted dark:text-ink-dark-muted">
              Chaque build est un mini-projet guidé : cahier des charges, architecture attendue,
              étapes numérotées, tutoriel vidéo français et grille d&apos;évaluation. Validé dans
              l&apos;IDE, récompensé de <strong className="text-primary dark:text-accent">+50 XP</strong>.
            </p>
          </div>
          <div className="rounded-xl border-2 border-accent bg-accent-soft px-4 py-3 text-primary dark:bg-primary-900 dark:text-accent">
            <p className="font-mono text-2xl font-extrabold">{totalXp} XP</p>
            <p className="text-xs font-bold">à gagner sur {BUILDS.length} projets</p>
          </div>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {FEATURED.map(b => (
            <Link
              key={b.slug}
              href={`/builds/${b.slug}`}
              className="card-flat group flex flex-col p-6 transition-all hover:border-accent hover:shadow-[4px_4px_0px_#0A1D56] dark:hover:shadow-[4px_4px_0px_#FFA500]"
            >
              <div className="flex items-start justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-white group-hover:bg-accent group-hover:text-primary">
                  <IconRocket size={21} />
                </span>
                <Chip className="border-accent bg-accent-soft text-primary dark:bg-[#161F33] dark:text-accent">
                  <IconBolt size={12} /> +{b.xp} XP
                </Chip>
              </div>
              <h3 className="mt-4 text-lg font-extrabold text-primary dark:text-white">{b.title}</h3>
              <p className="mt-1.5 flex-1 text-sm leading-6 text-ink-muted dark:text-ink-dark-muted">{b.description}</p>
              <ul className="mt-4 space-y-1.5 text-xs font-semibold text-ink-muted dark:text-ink-dark-muted">
                <li className="flex items-center gap-2">
                  <IconListCheck size={14} className="text-accent" /> {b.guide.steps.length} étapes guidées · {b.difficulty}
                </li>
                {b.video && (
                  <li className="flex items-center gap-2">
                    <IconVideo size={14} className="text-accent" /> Tutoriel vidéo français : {b.video.author}
                  </li>
                )}
              </ul>
              <span className="mt-4 flex items-center gap-1.5 text-sm font-extrabold text-primary group-hover:text-accent dark:text-accent">
                Ouvrir le chantier <IconArrowRight size={14} />
              </span>
            </Link>
          ))}
        </div>

        <div className="mt-8 text-center">
          <Link
            href="/builds"
            className="inline-flex items-center gap-2 rounded-xl border-2 border-primary bg-primary px-5 py-2.5 text-sm font-extrabold text-white transition-colors hover:bg-primary-hover dark:border-accent dark:bg-accent dark:text-primary dark:hover:bg-accent-hover"
          >
            Voir les {BUILDS.length} projets guidés <IconArrowRight size={15} />
          </Link>
        </div>
      </div>
    </section>
  );
}
