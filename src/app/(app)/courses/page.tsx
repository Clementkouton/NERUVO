import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { CourseIcon, IconBolt, IconBook2, IconClock, IconStack2 } from "@/lib/icons";
import { Chip, ProgressBar } from "@/components/ui/card";

export const metadata: Metadata = { title: "Tous les parcours" };

export default async function CoursesPage() {
  const session = await getSession();
  if (!session) return null; // garantie par le layout (app)

  const courses = await prisma.course.findMany({
    where: { isPublished: true },
    orderBy: { order: "asc" },
    include: { chapters: { orderBy: { order: "asc" }, include: { lessons: { select: { id: true, isProOnly: true } } } } },
  });
  const progress = await prisma.userProgress.findMany({
    where: { userId: session.id, completed: true },
    select: { lessonId: true },
  });
  const done = new Set(progress.map(p => p.lessonId));

  return (
    <div className="mx-auto max-w-7xl">
        <h1 className="text-3xl font-extrabold text-primary dark:text-white">
          Tous les <span className="text-accent">parcours</span>
        </h1>
        <p className="mt-2 max-w-2xl text-ink-muted dark:text-ink-dark-muted">
          {courses.length} parcours complets et enrichis en français. Les 2 premiers chapitres de chaque
          parcours sont gratuits — les suivants s&apos;ouvrent avec NERUVO Pro.
        </p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map(c => {
            const lessons = c.chapters.flatMap(ch => ch.lessons);
            const completed = lessons.filter(l => done.has(l.id)).length;
            const pct = lessons.length ? (completed / lessons.length) * 100 : 0;
            const proCount = c.chapters.filter(ch => ch.isProOnly).length;
            const xpTotal = lessons.length * 15;
            const minutes = lessons.length * 10;
            const duration = minutes >= 60 ? `≈ ${Math.floor(minutes / 60)} h ${minutes % 60 ? `${minutes % 60} min` : ""}`.trim() : `≈ ${minutes} min`;
            return (
              <a key={c.id} href={`/courses/${c.slug}`} className="card-flat group p-6 transition-all hover:border-accent hover:shadow-[4px_4px_0px_#0A1D56] dark:hover:shadow-[4px_4px_0px_#FFA500]">
                <div className="flex items-start justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-white group-hover:bg-accent group-hover:text-primary">
                    <CourseIcon name={c.iconName} size={26} />
                  </span>
                  <div className="flex flex-col items-end gap-1.5">
                    <Chip>{c.difficulty}</Chip>
                    {proCount > 0 && <Chip className="border-accent text-primary dark:text-accent">{proCount} chap. Pro</Chip>}
                  </div>
                </div>
                <h2 className="mt-4 text-lg font-extrabold">{c.title}</h2>
                <p className="mt-1 line-clamp-2 text-sm leading-6 text-ink-muted dark:text-ink-dark-muted">{c.description}</p>
                {/* Métadonnées pédagogiques : chapitres, leçons, durée, XP */}
                <dl className="mt-4 grid grid-cols-4 gap-1.5 font-mono text-[11px] font-bold">
                  <div className="rounded-lg border border-line-light bg-surface-subtle px-2 py-1.5 dark:border-line-dark dark:bg-surface-dark">
                    <dt className="flex items-center gap-1 text-ink-muted dark:text-ink-dark-muted"><IconStack2 size={11} /> Chap.</dt>
                    <dd className="text-primary dark:text-accent">{c.chapters.length}</dd>
                  </div>
                  <div className="rounded-lg border border-line-light bg-surface-subtle px-2 py-1.5 dark:border-line-dark dark:bg-surface-dark">
                    <dt className="flex items-center gap-1 text-ink-muted dark:text-ink-dark-muted"><IconBook2 size={11} /> Leçons</dt>
                    <dd className="text-primary dark:text-accent">{lessons.length}</dd>
                  </div>
                  <div className="rounded-lg border border-line-light bg-surface-subtle px-2 py-1.5 dark:border-line-dark dark:bg-surface-dark">
                    <dt className="flex items-center gap-1 text-ink-muted dark:text-ink-dark-muted"><IconClock size={11} /> Durée</dt>
                    <dd className="text-primary dark:text-accent">{duration}</dd>
                  </div>
                  <div className="rounded-lg border border-line-light bg-surface-subtle px-2 py-1.5 dark:border-line-dark dark:bg-surface-dark">
                    <dt className="flex items-center gap-1 text-ink-muted dark:text-ink-dark-muted"><IconBolt size={11} /> XP</dt>
                    <dd className="text-accent">{xpTotal}</dd>
                  </div>
                </dl>
                {/* Technologies maîtrisées (langage du parcours) */}
                <p className="mt-3 text-[11px] font-semibold uppercase tracking-wide text-ink-muted dark:text-ink-dark-muted">
                  Technologie : <span className="font-mono font-bold text-primary dark:text-accent">{c.language}</span>
                </p>
                <div className="mt-3">
                  <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-ink-muted">
                    <span>{completed}/{lessons.length} leçons</span>
                    <span>{Math.round(pct)}%</span>
                  </div>
                  <ProgressBar pct={pct} />
                </div>
              </a>
            );
          })}
        </div>
    </div>
  );
}
