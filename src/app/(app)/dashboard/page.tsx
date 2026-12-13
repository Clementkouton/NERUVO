import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { levelProgress, activitySeries } from "@/lib/xp";
import { CourseIcon, IconBolt, IconCrown, IconFlame, IconCircleCheck, IconTrophy, IconLock, IconArrowRight, IconTarget } from "@/lib/icons";
import { Button } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/card";
import { ActivityChart } from "@/components/dashboard/activity-chart";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Tableau de bord" };

// Carte nette style Finexy : rounded-xl, bordure fine, icône encadrée.
function Panel({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <section className={cn("rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#111827]", className)}>
      {children}
    </section>
  );
}

export default async function DashboardPage() {
  const session = await getSession();
  const user = session ? await prisma.user.findUnique({ where: { id: session.id } }) : null;
  if (!user) return null; // le layout (app) garantit la session

  const completions = await prisma.userProgress.findMany({
    where: { userId: user.id, completed: true },
    orderBy: { completedAt: "desc" },
    select: {
      completedAt: true,
      lesson: {
        select: {
          id: true, title: true, slug: true,
          chapter: { select: { slug: true, title: true, course: { select: { slug: true, title: true, iconName: true } } } },
        },
      },
    },
  });
  const bonuses = await prisma.bonusCompletion.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    select: { createdAt: true, xpAwarded: true, kind: true, refSlug: true },
  });
  const totalLessons = await prisma.lesson.count();
  const badges = await prisma.badge.findMany({ orderBy: { code: "asc" }, include: { users: { where: { userId: user.id }, select: { earnedAt: true } } } });
  const certificates = await prisma.certificate.count({ where: { userId: user.id } });
  const proActive = user.isPro && (!user.proExpiresAt || user.proExpiresAt > new Date());

  const lv = levelProgress(user.xp);
  const completedCount = completions.length;
  const doneIds = new Set(completions.map(c => c.lesson.id));

  // — Données du graphique (séries sérialisées pour le composant client) —
  const chartCompletions = completions.map(c => ({ completedAt: c.completedAt }));
  const chartBonuses = bonuses.map(b => ({ createdAt: b.createdAt, xpAwarded: b.xpAwarded }));
  const weekSeries = activitySeries(chartCompletions, chartBonuses, "week");
  const weekXp = weekSeries.reduce((s, p) => s + p.total, 0);

  // — Tableau « Parcours en cours » : cours avec au moins une leçon faite —
  const allCourses = await prisma.course.findMany({
    where: { isPublished: true },
    orderBy: { order: "asc" },
    select: {
      slug: true, title: true, language: true, iconName: true,
      chapters: { orderBy: { order: "asc" }, select: { slug: true, title: true, lessons: { orderBy: { order: "asc" }, select: { id: true, slug: true, title: true } } } },
    },
  });

  interface CourseRow {
    slug: string; title: string; language: string; iconName: string;
    completed: number; total: number; pct: number;
    currentChapter: string | null;
    nextLesson: { slug: string; title: string } | null;
  }
  const rows: CourseRow[] = [];
  let nextQuest: { courseSlug: string; courseTitle: string; iconName: string; lessonSlug: string; lessonTitle: string; chapterTitle: string } | null = null;

  for (const c of allCourses) {
    const flat = c.chapters.flatMap(ch => ch.lessons.map(l => ({ ...l, chapterTitle: ch.title, chapterSlug: ch.slug })));
    if (!flat.length) continue;
    const next = flat.find(l => !doneIds.has(l.id)) ?? null;
    const completed = flat.filter(l => doneIds.has(l.id)).length;
    if (next && !nextQuest) {
      nextQuest = {
        courseSlug: c.slug, courseTitle: c.title, iconName: c.iconName,
        lessonSlug: next.slug, lessonTitle: next.title, chapterTitle: next.chapterTitle,
      };
    }
    if (completed > 0 && next) {
      rows.push({
        slug: c.slug, title: c.title, language: c.language, iconName: c.iconName,
        completed, total: flat.length,
        pct: (completed / flat.length) * 100,
        currentChapter: next.chapterTitle,
        nextLesson: { slug: next.slug, title: next.title },
      });
    }
    if (rows.length >= 5) break;
  }

  const KPIS = [
    {
      icon: IconBolt, label: "XP Total", value: user.xp,
      badge: weekXp > 0 ? `+${weekXp} cette semaine` : "Aucun XP cette semaine",
      badgeTone: weekXp > 0 ? "positive" : "neutral",
      sub: `${lv.current}/${lv.needed} XP vers le niveau ${lv.level + 1}`,
    },
    {
      icon: IconCrown, label: "Niveau Actuel", value: lv.level,
      badge: `${lv.pct}% du prochain niveau`,
      badgeTone: "progress",
      sub: `Palier de 200 XP — ${200 - lv.current} XP restants`,
    },
    {
      icon: IconFlame, label: "Série / Streak", value: `${user.streak} j`,
      badge: user.streak > 0 ? "Série en cours" : "Lance-toi aujourd'hui",
      badgeTone: user.streak > 0 ? "positive" : "neutral",
      sub: user.streak > 1 ? "Code aujourd'hui pour garder la flamme" : "Une leçon par jour suffit pour démarrer",
    },
    {
      icon: IconCircleCheck, label: "Leçons & Certificats", value: `${completedCount}/${totalLessons}`,
      badge: `${certificates} certificat${certificates > 1 ? "s" : ""}`,
      badgeTone: certificates > 0 ? "positive" : "neutral",
      sub: `${Math.round(totalLessons ? (completedCount / totalLessons) * 100 : 0)} % du catalogue exploré`,
    },
  ] as const;

  const earnedBadges = badges.filter(b => b.users.length > 0);
  const lockedBadges = badges.filter(b => b.users.length === 0);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* En-tête apprenant */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Salut {user.name.split(" ")[0]} 👋
          </h2>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            Plan {proActive ? "NERUVO Pro 👑" : "Explorateur"} · Membre depuis {user.createdAt.toLocaleDateString("fr-FR")}
          </p>
        </div>
        {!proActive && (
          <Button href="/pricing" variant="accent">Passer Pro — 5 000 FCFA/mois</Button>
        )}
      </div>

      {/* Rangée 1 — 4 cartes KPI Finexy */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {KPIS.map(k => (
          <Panel key={k.label}>
            <div className="flex items-start justify-between gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-primary-100 bg-primary-50 text-primary dark:border-slate-700 dark:bg-[#0A1D56] dark:text-accent">
                <k.icon size={21} stroke={2} />
              </span>
              <span
                className={cn(
                  "rounded-lg px-2 py-1 text-[10.5px] font-bold",
                  k.badgeTone === "positive" && "bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-400",
                  k.badgeTone === "progress" && "bg-amber-50 text-amber-700 dark:bg-[#161F33] dark:text-accent",
                  k.badgeTone === "neutral" && "bg-slate-100 text-slate-600 dark:bg-[#1E293B] dark:text-slate-400"
                )}
              >
                {k.badge}
              </span>
            </div>
            <p className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">{k.value}</p>
            <p className="text-sm font-bold text-slate-700 dark:text-slate-300">{k.label}</p>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{k.sub}</p>
          </Panel>
        ))}
      </div>

      {/* Rangée 2 — grille asymétrique 8 + 4 colonnes */}
      <div className="grid gap-4 xl:grid-cols-12">
        {/* Colonne gauche (8 cols) */}
        <div className="space-y-4 xl:col-span-8">
          <Panel>
            <ActivityChart completions={chartCompletions} bonuses={chartBonuses} />
          </Panel>

          {/* Tableau récapitulatif des parcours en cours */}
          <Panel>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Parcours en cours</h3>
              <Button href="/courses" variant="ghost" size="sm" className="text-primary dark:text-accent">
                Tous les parcours <IconArrowRight size={14} />
              </Button>
            </div>
            {rows.length === 0 ? (
              <div className="mt-4 rounded-xl border-2 border-dashed border-slate-200 p-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
                Aucun parcours commencé — choisis ton premier parcours et gagne tes 15 premiers XP.
                <div className="mt-3"><Button href="/courses" variant="accent" size="sm">Explorer les parcours</Button></div>
              </div>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[540px] border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-left text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:text-slate-400">
                      <th className="pb-2 pr-3">Langage</th>
                      <th className="pb-2 pr-3">Chapitre actuel</th>
                      <th className="pb-2 pr-3">Progression</th>
                      <th className="pb-2 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map(r => (
                      <tr key={r.slug} className="border-b border-slate-100 last:border-0 dark:border-slate-800/60">
                        <td className="py-3 pr-3">
                          <div className="flex items-center gap-2.5">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-white dark:bg-accent dark:text-[#0A1D56]">
                              <CourseIcon name={r.iconName} size={17} />
                            </span>
                            <div className="min-w-0">
                              <p className="truncate font-extrabold text-slate-900 dark:text-white">{r.title}</p>
                              <p className="text-[11px] font-semibold uppercase text-slate-400">{r.language}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 pr-3 text-slate-600 dark:text-slate-400">{r.currentChapter}</td>
                        <td className="py-3 pr-3">
                          <div className="flex w-40 items-center gap-2">
                            <ProgressBar pct={r.pct} className="h-2 flex-1" />
                            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">{r.completed}/{r.total}</span>
                          </div>
                        </td>
                        <td className="py-3 text-right">
                          {r.nextLesson && (
                            <Button href={`/learn/${r.slug}/${r.nextLesson.slug}`} variant="primary" size="sm">
                              Continuer
                            </Button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>
        </div>

        {/* Colonne droite (4 cols) */}
        <div className="space-y-4 xl:col-span-4">
          {/* Prochaine Quête */}
          <Panel className="border-accent">
            <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
              <IconTarget size={18} className="text-accent" /> Prochaine Quête
            </h3>
            {nextQuest ? (
              <div className="mt-3 rounded-xl border-2 border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-[#0B1120]">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary text-white dark:bg-accent dark:text-[#0A1D56]">
                    <CourseIcon name={nextQuest.iconName} size={20} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400">{nextQuest.courseTitle}</p>
                    <p className="truncate text-sm font-extrabold text-slate-900 dark:text-white">{nextQuest.lessonTitle}</p>
                  </div>
                </div>
                <p className="mt-2 truncate text-xs text-slate-500 dark:text-slate-400">Chapitre : {nextQuest.chapterTitle}</p>
                <Button href={`/learn/${nextQuest.courseSlug}/${nextQuest.lessonSlug}`} variant="accent" size="sm" className="mt-3 w-full">
                  Lancer la leçon (+15 XP) <IconArrowRight size={14} />
                </Button>
              </div>
            ) : (
              <div className="mt-3 rounded-xl border-2 border-dashed border-slate-200 p-4 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
                Ta première quête t&apos;attend : ouvre un parcours et valide ta première leçon.
                <div className="mt-3"><Button href="/courses" variant="accent" size="sm">Choisir un parcours</Button></div>
              </div>
            )}
          </Panel>

          {/* Derniers badges */}
          <Panel>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Derniers badges</h3>
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">{earnedBadges.length}/{badges.length}</span>
            </div>
            <ul className="mt-3 space-y-2.5">
              {[...earnedBadges.slice(-3).reverse(), ...lockedBadges.slice(0, 3 - Math.min(3, earnedBadges.length))].slice(0, 4).map(b => {
                const earned = b.users.length > 0;
                return (
                  <li key={b.id} className={cn("flex items-center gap-3 rounded-xl border-2 p-2.5", earned ? "border-accent bg-accent-soft dark:bg-[#161F33]" : "border-slate-200 opacity-70 dark:border-slate-800")}>
                    <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg", earned ? "bg-accent text-primary" : "bg-slate-100 text-slate-400 dark:bg-[#1E293B] dark:text-slate-500")}>
                      {earned ? <IconTrophy size={17} /> : <IconLock size={15} />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-extrabold text-slate-900 dark:text-white">{b.name}</p>
                      <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                        {earned && b.users[0] ? `Débloqué le ${b.users[0].earnedAt.toLocaleDateString("fr-FR")}` : b.description}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
            <p className="mt-3 text-[11px] leading-4 text-slate-500 dark:text-slate-400">
              Valide des leçons, maintiens ton streak et termine des parcours pour débloquer les {badges.length} badges.
            </p>
          </Panel>
        </div>
      </div>
    </div>
  );
}
