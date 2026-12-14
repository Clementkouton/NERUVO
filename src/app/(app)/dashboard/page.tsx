import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { levelProgress, activitySeries } from "@/lib/xp";
import { CourseIcon, IconBolt, IconCrown, IconFlame, IconCircleCheck, IconTrophy, IconLock, IconArrowRight, IconTarget, IconSparkles, IconCheck } from "@/lib/icons";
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

/** Micro-graphique (sparkline) — barres unies, zéro dégradé. */
function Spark({ values, tone }: { values: number[]; tone: "primary" | "accent" }) {
  const max = Math.max(...values, 1);
  return (
    <div className="flex h-8 items-end gap-[3px]" aria-hidden="true">
      {values.map((v, i) => (
        <span
          key={i}
          className={cn("w-1.5 rounded-sm", tone === "accent" ? "bg-accent" : "bg-primary dark:bg-accent")}
          style={{ height: `${Math.max(Math.round((v / max) * 100), 8)}%` }}
        />
      ))}
    </div>
  );
}

interface GoalDef { label: string; hint: string; done: number; total: number }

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

  // — Objectifs du jour (leçons et XP d'aujourd'hui) —
  const startToday = new Date();
  startToday.setHours(0, 0, 0, 0);
  const lessonsToday = completions.filter(c => c.completedAt && c.completedAt >= startToday).length;
  const xpToday = lessonsToday * 15 + bonuses.filter(b => b.createdAt >= startToday).reduce((s, b) => s + b.xpAwarded, 0);
  const GOALS: GoalDef[] = [
    { label: "Valider 1 leçon", hint: "15 XP garantis", done: Math.min(lessonsToday, 1), total: 1 },
    { label: "Gagner 20 XP", hint: "leçons + défis + bonus", done: Math.min(xpToday, 20), total: 20 },
    { label: "Coder aujourd'hui", hint: "garder la flamme du streak", done: xpToday > 0 ? 1 : 0, total: 1 },
  ];
  const goalsDone = GOALS.filter(g => g.done >= g.total).length;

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

  // — Aperçu du chapitre de la quête en cours (premières lignes de la consigne) —
  const questPreview = nextQuest
    ? (await prisma.lesson.findFirst({
        where: {
          slug: nextQuest.lessonSlug,
          chapter: { slug: { in: allCourses.find(c => c.slug === nextQuest.courseSlug)?.chapters.map(ch => ch.slug) ?? [] } },
        },
        select: { instructionsMarkdown: true },
      }))?.instructionsMarkdown?.replace(/[#*`>~]/g, "").replace(/\s+/g, " ").trim().slice(0, 170) ?? null
    : null;

  // — Sparklines : XP et leçons par jour (7 derniers points) —
  const sparkXp = weekSeries.map(p => p.total);
  const sparkLessons = weekSeries.map(p => Math.round(p.lessonXp / 15));
  const sparkStreak = weekSeries.map((p, i) => {
    const active = p.total > 0;
    return i >= weekSeries.length - Math.min(user.streak, 7) || active ? Math.max(p.total / 15, 1) : 0;
  });

  const KPIS = [
    {
      icon: IconBolt, label: "XP Total", value: user.xp,
      badge: weekXp > 0 ? `+${weekXp} cette semaine` : "Aucun XP cette semaine",
      badgeTone: weekXp > 0 ? "positive" : "neutral",
      sub: `${lv.current}/${lv.needed} XP vers le niveau ${lv.level + 1}`,
      spark: sparkXp,
      tone: "accent" as const,
    },
    {
      icon: IconCrown, label: "Niveau Actuel", value: lv.level,
      badge: `${lv.pct}% du prochain niveau`,
      badgeTone: "progress",
      sub: `Palier de 200 XP — ${200 - lv.current} XP restants`,
      spark: null,
      tone: "primary" as const,
    },
    {
      icon: IconFlame, label: "Série / Streak", value: `${user.streak} j`,
      badge: user.streak > 0 ? "Série en cours" : "Lance-toi aujourd'hui",
      badgeTone: user.streak > 0 ? "positive" : "neutral",
      sub: user.streak > 1 ? "Code aujourd'hui pour garder la flamme" : "Une leçon par jour suffit pour démarrer",
      spark: sparkStreak,
      tone: "primary" as const,
    },
    {
      icon: IconCircleCheck, label: "Leçons & Certificats", value: `${completedCount}/${totalLessons}`,
      badge: `${certificates} certificat${certificates > 1 ? "s" : ""}`,
      badgeTone: certificates > 0 ? "positive" : "neutral",
      sub: `${Math.round(totalLessons ? (completedCount / totalLessons) * 100 : 0)} % du catalogue exploré`,
      spark: sparkLessons,
      tone: "primary" as const,
    },
  ] as const;

  const earnedBadges = badges.filter(b => b.users.length > 0);
  const lockedBadges = badges.filter(b => b.users.length === 0);
  const badgeShowcase = [...earnedBadges.slice(-4).reverse(), ...lockedBadges.slice(0, Math.max(0, 8 - Math.min(earnedBadges.length, 4)))].slice(0, 8);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* En-tête apprenant */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            Salut {user.name.split(" ")[0]}
            <IconSparkles size={20} className="text-accent" />
          </h2>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            Plan {proActive ? "NERUVO Pro" : "Explorateur"} · Membre depuis {user.createdAt.toLocaleDateString("fr-FR")}
          </p>
        </div>
        {!proActive && (
          <Button href="/pricing" variant="accent">Passer Pro — 5 000 FCFA/mois</Button>
        )}
      </div>

      {/* Rangée 1 — 4 cartes KPI Finexy avec micro-graphiques */}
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
            <div className="mt-3 border-t-2 border-slate-100 pt-3 dark:border-slate-800">
              {k.spark ? <Spark values={[...k.spark]} tone={k.tone} /> : <ProgressBar pct={lv.pct} className="h-2" />}
            </div>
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

          {/* Objectifs du jour */}
          <Panel>
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
                <IconTarget size={17} className="text-accent" /> Objectifs du jour
              </h3>
              <span className={cn(
                "rounded-lg px-2 py-1 text-[10.5px] font-bold",
                goalsDone === GOALS.length ? "bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-400" : "bg-slate-100 text-slate-600 dark:bg-[#1E293B] dark:text-slate-400"
              )}>
                {goalsDone}/{GOALS.length} accomplis
              </span>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {GOALS.map(g => {
                const pct = (g.done / g.total) * 100;
                const ok = g.done >= g.total;
                return (
                  <div key={g.label} className={cn(
                    "rounded-xl border-2 p-3.5",
                    ok ? "border-semantic-success/50 bg-green-50/50 dark:bg-green-950/20" : "border-slate-200 dark:border-slate-800"
                  )}>
                    <div className="flex items-center justify-between">
                      <p className="text-[13px] font-extrabold text-slate-900 dark:text-white">{g.label}</p>
                      <span className={cn(
                        "flex h-6 w-6 items-center justify-center rounded-lg",
                        ok ? "bg-semantic-success text-white" : "bg-slate-100 text-slate-400 dark:bg-[#1E293B] dark:text-slate-500"
                      )}>
                        {ok ? <IconCheck size={14} /> : <IconTarget size={13} />}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{g.hint}</p>
                    <div className="mt-2.5">
                      <ProgressBar pct={pct} className="h-2" />
                      <p className="mt-1 font-mono text-[10.5px] font-bold text-slate-500 dark:text-slate-400">
                        {g.total === 1 ? (ok ? "accompli" : "à faire") : `${g.done}/${g.total} XP`}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </Panel>
        </div>

        {/* Colonne droite (4 cols) */}
        <div className="space-y-4 xl:col-span-4">
          {/* Quête en cours avec aperçu du chapitre */}
          <Panel className="border-accent">
            <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-900 dark:text-white">
              <IconTarget size={18} className="text-accent" /> Quête en cours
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
                {questPreview && (
                  <div className="mt-3 rounded-lg border-2 border-slate-200 bg-white p-2.5 dark:border-slate-700 dark:bg-[#111827]">
                    <p className="text-[10.5px] font-extrabold uppercase tracking-wide text-slate-400">Aperçu de la mission</p>
                    <p className="mt-1 line-clamp-3 text-xs leading-5 text-slate-600 dark:text-slate-300">{questPreview}…</p>
                  </div>
                )}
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

          {/* Vitrine de badges RPG */}
          <Panel>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Badges RPG</h3>
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">{earnedBadges.length}/{badges.length} débloqués</span>
            </div>
            <div className="mt-3 grid grid-cols-4 gap-2">
              {badgeShowcase.map(b => {
                const earned = b.users.length > 0;
                return (
                  <div
                    key={b.id}
                    title={earned ? `${b.name} — débloqué` : `${b.name} — verrouillé : ${b.description}`}
                    className={cn(
                      "flex aspect-square flex-col items-center justify-center gap-1 rounded-xl border-2 p-1.5 text-center transition-transform hover:scale-105",
                      earned
                        ? "border-accent bg-accent-soft shadow-[3px_3px_0px_#0A1D56] dark:bg-[#161F33] dark:shadow-[3px_3px_0px_#FFA500]"
                        : "border-dashed border-slate-300 bg-slate-50 opacity-70 dark:border-slate-700 dark:bg-[#0B1120]"
                    )}
                  >
                    <span className={cn(
                      "flex h-7 w-7 items-center justify-center rounded-lg",
                      earned ? "bg-accent text-primary" : "bg-slate-200 text-slate-400 dark:bg-[#1E293B] dark:text-slate-500"
                    )}>
                      {earned ? <IconTrophy size={14} /> : <IconLock size={12} />}
                    </span>
                    <p className={cn(
                      "w-full truncate text-[9.5px] font-bold leading-tight",
                      earned ? "text-primary dark:text-accent" : "text-slate-400 dark:text-slate-500"
                    )}>
                      {b.name}
                    </p>
                  </div>
                );
              })}
            </div>
            <p className="mt-3 text-[11px] leading-4 text-slate-500 dark:text-slate-400">
              Valide des leçons, maintiens ton streak et termine des parcours pour débloquer les {badges.length} badges.
            </p>
          </Panel>
        </div>
      </div>
    </div>
  );
}
