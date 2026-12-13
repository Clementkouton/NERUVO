import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { CourseIcon, IconCircleCheck, IconLock, IconBolt } from "@/lib/icons";
import { Chip, ProgressBar } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Parcours" };

interface Props {
  params: Promise<{ courseSlug: string }>;
}

export default async function CourseDetailPage({ params }: Props) {
  const { courseSlug } = await params;
  const session = await getSession();
  if (!session) return null; // garantie par le layout (app)

  const course = await prisma.course.findUnique({
    where: { slug: courseSlug },
    include: { chapters: { orderBy: { order: "asc" }, include: { lessons: { orderBy: { order: "asc" }, select: { id: true, slug: true, title: true, xpReward: true, isProOnly: true } } } } },
  });
  if (!course) notFound();

  const user = await prisma.user.findUnique({ where: { id: session.id }, select: { isPro: true, proExpiresAt: true } });
  const proActive = Boolean(user?.isPro && (!user?.proExpiresAt || user.proExpiresAt > new Date()));
  const progress = await prisma.userProgress.findMany({
    where: { userId: session.id, completed: true },
    select: { lessonId: true },
  });
  const done = new Set(progress.map(p => p.lessonId));

  const flat = course.chapters.flatMap(ch => ch.lessons);
  const totalXp = flat.reduce((a, l) => a + l.xpReward, 0);
  const completed = flat.filter(l => done.has(l.id)).length;
  const pct = flat.length ? (completed / flat.length) * 100 : 0;
  const firstIncomplete = flat.find(l => !done.has(l.id) && (!l.isProOnly || proActive));

  return (
    <div className="mx-auto max-w-5xl">
        {/* En-tête du parcours */}
        <div className="card-flat flex flex-wrap items-center gap-5 p-7">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-white">
            <CourseIcon name={course.iconName} size={32} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-extrabold">{course.title}</h1>
              <Chip>{course.difficulty}</Chip>
              <Chip>{course.language}</Chip>
            </div>
            <p className="mt-1 text-sm text-ink-muted dark:text-ink-dark-muted">{course.description}</p>
          </div>
          <div className="min-w-56">
            <p className="mb-1.5 text-xs font-semibold text-ink-muted">{completed}/{flat.length} leçons · {Math.round((flat.filter(l => done.has(l.id)).reduce((a, l) => a + l.xpReward, 0) / Math.max(totalXp, 1)) * 100)}% des XP</p>
            <ProgressBar pct={pct} />
          </div>
        </div>

        {/* CTA reprise */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-semibold text-ink-muted dark:text-ink-dark-muted">
            {completed === 0 ? "Prêt à démarrer ?" : completed === flat.length ? "Parcours terminé — certificat émis 🏆" : "Reprends là où tu t'es arrêté."}
          </p>
          <Button href={firstIncomplete ? `/learn/${course.slug}/${firstIncomplete.slug}` : flat[0] ? `/learn/${course.slug}/${flat[0].slug}` : "/courses"} variant="accent">
            {completed === 0 ? "Commencer le parcours" : completed === flat.length ? "Revoir la première leçon" : "Continuer"} →
          </Button>
        </div>

        {/* Chapitres */}
        <div className="mt-8 space-y-5">
          {course.chapters.map(ch => {
            const chDone = ch.lessons.filter(l => done.has(l.id)).length;
            const chPct = ch.lessons.length ? (chDone / ch.lessons.length) * 100 : 0;
            const locked = ch.isProOnly && !proActive;
            return (
              <section key={ch.id} className="card-flat p-0 overflow-hidden">
                <header className={`flex flex-wrap items-center justify-between gap-3 border-b-2 px-6 py-4 ${locked ? "border-line-light bg-surface-subtle dark:border-line-dark dark:bg-surface-dark" : "border-line-light bg-surface-light dark:border-line-dark dark:bg-surface-dark-subtle"}`}>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="font-extrabold">Chapitre {ch.order} — {ch.title}</h2>
                      {ch.isProOnly && <Chip className="border-accent text-primary dark:text-accent">{locked ? <IconLock size={11} /> : null} Pro</Chip>}
                    </div>
                    <p className="mt-0.5 text-xs text-ink-muted">{ch.description || `Chapitre migré de Codédex — ${ch.title}`}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold text-ink-muted">{chDone}/{ch.lessons.length}</span>
                    <ProgressBar pct={chPct} className="w-28" />
                  </div>
                </header>
                <ul className="divide-y-2 divide-line-light dark:divide-line-dark">
                  {ch.lessons.map(l => {
                    const isDone = done.has(l.id);
                    const lessonLocked = (l.isProOnly || ch.isProOnly) && !proActive;
                    return (
                      <li key={l.id}>
                        <a
                          href={lessonLocked ? "/pricing" : `/learn/${course.slug}/${l.slug}`}
                          className="flex items-center gap-3 px-6 py-3.5 text-sm transition-colors hover:bg-surface-subtle dark:hover:bg-line-dark"
                        >
                          <span
                            className={
                              isDone
                                ? "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-semantic-success text-white"
                                : lessonLocked
                                  ? "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-line-light text-ink-muted dark:bg-line-dark"
                                  : "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 border-line-light text-ink-muted dark:border-line-dark"
                            }
                          >
                            {isDone ? <IconCircleCheck size={15} /> : lessonLocked ? <IconLock size={13} /> : <IconBolt size={13} className="text-accent" />}
                          </span>
                          <span className={`flex-1 font-semibold ${isDone ? "text-ink-muted line-through decoration-semantic-success/60" : ""}`}>{l.title}</span>
                          <Chip>{l.xpReward} XP</Chip>
                          {lessonLocked && <Chip className="border-accent text-primary dark:text-accent">Pro</Chip>}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
    </div>
  );
}
