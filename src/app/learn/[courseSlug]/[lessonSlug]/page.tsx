import { redirect, notFound } from "next/navigation";
import {
  IconLock,
  IconCrown,
  IconArrowRight,
} from "@/lib/icons";
import type { Metadata } from "next";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { LessonView } from "@/components/learn/lesson-view";

import { Button } from "@/components/ui/button";
import { formatFCFA, PLAN_LIFETIME } from "@/lib/plans";
import type { LessonValidationRules } from "@/lib/validate";

export const metadata: Metadata = { title: "Leçon" };

interface Props {
  params: Promise<{ courseSlug: string; lessonSlug: string }>;
}

export default async function LearnPage({ params }: Props) {
  const { courseSlug, lessonSlug } = await params;
  const session = await getSession();
  if (!session) redirect(`/login?next=/learn/${courseSlug}/${lessonSlug}`);

  const course = await prisma.course.findUnique({
    where: { slug: courseSlug },
    include: { chapters: { orderBy: { order: "asc" }, include: { lessons: { orderBy: { order: "asc" } } } } },
  });
  if (!course) notFound();

  // Ordre plat : chapitres puis leçons
  const flat = course.chapters.flatMap(ch => ch.lessons.map(l => ({ lesson: l, chapter: ch })));
  const idx = flat.findIndex(f => f.lesson.slug === lessonSlug);
  if (idx === -1) notFound();
  const { lesson, chapter } = flat[idx];
  const prev = idx > 0 ? flat[idx - 1] : null;
  const next = idx < flat.length - 1 ? flat[idx + 1] : null;

  const user = await prisma.user.findUnique({ where: { id: session.id } });
  if (!user) redirect("/login");
  const proActive = user.isPro && (!user.proExpiresAt || user.proExpiresAt > new Date());
  const needsPro = lesson.isProOnly || chapter.isProOnly;

  const progress = await prisma.userProgress.findUnique({
    where: { userId_lessonId: { userId: user.id, lessonId: lesson.id } },
  });

  if (needsPro && !proActive) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-surface-subtle p-6 dark:bg-surface-dark">
        <div className="card-flat max-w-lg p-8 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-white">
            <IconLock size={26} />
          </span>
          <h1 className="mt-4 text-2xl font-extrabold">Cette leçon est réservée au plan Pro</h1>
          <p className="mt-2 text-sm leading-7 text-ink-muted">
            « {lesson.title} » ({lesson.xpReward} XP) fait partie du chapitre « {chapter.title} » du parcours{" "}
            <strong>{course.title}</strong>. Passe NERUVO Pro pour débloquer les {flat.filter(f => f.lesson.isProOnly || f.chapter.isProOnly).length} leçons avancées, le Mentor illimité et les projets guidés.
          </p>
          <div className="mt-5 flex flex-col items-center gap-2 text-sm font-bold">
            <span className="rounded-xl border-2 border-accent bg-accent-soft px-4 py-2 text-primary dark:bg-primary-900 dark:text-accent">
              <IconCrown size={16} className="mr-1.5 inline" /> Pro mensuel {formatFCFA(5000)} · à vie {formatFCFA(PLAN_LIFETIME)}
            </span>
          </div>
          <div className="mt-6 flex justify-center gap-2">
            <Button href="/pricing" variant="accent">Débloquer avec SasPay <IconArrowRight size={16} /></Button>
            <Button href={`/courses/${courseSlug}`} variant="ghost">Retour au parcours</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <LessonView
        lesson={{
          id: lesson.id,
          slug: lesson.slug,
          title: lesson.title,
          contentMarkdown: lesson.contentMarkdown,
          instructionsMarkdown: lesson.instructionsMarkdown,
          starterCode: lesson.starterCode,
          solutionCode: lesson.solutionCode,
          validationRules: (lesson.validationRules ?? {}) as LessonValidationRules,
          hints: lesson.hints,
          execEngine: lesson.execEngine,
          xpReward: lesson.xpReward,
          isProOnly: lesson.isProOnly,
          order: lesson.order,
          chapterSlug: chapter.slug,
          chapterTitle: chapter.title,
          courseSlug: course.slug,
          courseTitle: course.title,
          courseLanguage: course.language,
        }}
        prevHref={prev ? `/learn/${courseSlug}/${prev.lesson.slug}` : null}
        nextHref={next ? `/learn/${courseSlug}/${next.lesson.slug}` : null}
        completed={Boolean(progress?.completed)}
        isPro={proActive}
        userName={user.name.split(" ")[0]}
      />
      {progress?.completed && (
        <p className="sr-only">Leçon terminée ✓</p>
      )}
    </>
  );
}
