"use client";

// ============================================================
// NERUVO — Carte du Monde des Parcours (landing)
// Parcours reliés par des étapes visuelles (SVG flat, traits
// pointillés #FFA500), info-bulle détaillée au survol/clavier.
// Zéro dégradé : aplats unis uniquement.
// ============================================================
import Link from "next/link";
import catalog from "@/data/catalog.json";
import { CourseIcon } from "@/lib/icons";
import { IconMap, IconBolt } from "@tabler/icons-react";
import { cn } from "@/lib/utils";

interface VideoInfo { id: string; author: string; title: string }
type CatalogX = typeof catalog & { chapterVideos?: Record<string, VideoInfo> };

interface MapNode {
  slug: string;
  x: number; // position % horizontale
  y: number; // position % verticale
  next: string[]; // parcours débloqués ensuite
  tone: "primary" | "accent";
}

const NODES: MapNode[] = [
  { slug: "python", x: 10, y: 30, next: ["javascript"], tone: "accent" },
  { slug: "html", x: 30, y: 12, next: ["css"], tone: "primary" },
  { slug: "css", x: 30, y: 48, next: ["javascript"], tone: "primary" },
  { slug: "javascript", x: 50, y: 30, next: ["react", "sql"], tone: "accent" },
  { slug: "command-line", x: 10, y: 78, next: ["git"], tone: "primary" },
  { slug: "git", x: 30, y: 82, next: [], tone: "primary" },
  { slug: "sql", x: 70, y: 62, next: ["numpy"], tone: "primary" },
  { slug: "react", x: 70, y: 18, next: [], tone: "primary" },
  { slug: "numpy", x: 90, y: 40, next: [], tone: "accent" },
];

export function WorldMap() {
  const courses = catalog.courses;
  const bySlug = new Map(courses.map(c => [c.slug, c]));
  const lessonCount = (slug: string) => {
    const c = bySlug.get(slug);
    if (!c) return 0;
    return c.chapters.reduce((a, ch) => a + ch.lessons.length, 0);
  };
  const videos = (catalog as CatalogX).chapterVideos ?? {};
  const frCovered = Object.keys(videos).length;

  return (
    <section className="border-b-2 border-line-light bg-surface-light dark:border-line-dark dark:bg-[#0B1120]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="flex items-center gap-2 text-sm font-extrabold text-accent">
              <IconMap size={18} /> Carte du monde des parcours
            </p>
            <h2 className="mt-2 text-3xl font-extrabold text-primary dark:text-white">
              Chaque parcours débloque le suivant
            </h2>
            <p className="mt-3 leading-7 text-ink-muted dark:text-ink-dark-muted">
              Python ouvre JavaScript, JavaScript ouvre React et SQL, SQL ouvre la data science.
              Survole une étape pour voir sa récompense : chapitres, leçons et XP à la clé.
            </p>
          </div>
          <div className="rounded-xl border-2 border-accent bg-accent-soft px-4 py-3 text-primary dark:bg-primary-900 dark:text-accent">
            <p className="font-mono text-2xl font-extrabold">{frCovered} chapitres</p>
            <p className="text-xs font-bold">avec tutoriel vidéo français intégré</p>
          </div>
        </div>

        {/* Carte : conteneur relatif + SVG de connexions + nœuds absolus */}
        <div className="relative mt-10 h-[440px] w-full rounded-2xl border-2 border-line-light bg-surface-subtle sm:h-[480px] dark:border-line-dark dark:bg-[#090D16]">
          <svg className="absolute inset-0 h-full w-full" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {NODES.map(n =>
              n.next.map(target => {
                const t = NODES.find(o => o.slug === target);
                if (!t) return null;
                return (
                  <line
                    key={`${n.slug}-${target}`}
                    x1={n.x + 5} y1={n.y + 9} x2={t.x + 5} y2={t.y + 9}
                    stroke="#FFA500" strokeWidth="0.45" strokeDasharray="1.6 1.4" strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                  />
                );
              })
            )}
          </svg>

          {NODES.map(n => {
            const c = bySlug.get(n.slug);
            if (!c) return null;
            const lessons = lessonCount(n.slug);
            const xp = lessons * 15;
            return (
              <div
                key={n.slug}
                className="group absolute w-[20%] min-w-[150px]"
                style={{ left: `${n.x}%`, top: `${n.y}%` }}
              >
                <Link
                  href={`/courses/${c.slug}`}
                  className={cn(
                    "flex items-center gap-2.5 rounded-xl border-2 p-2.5 transition-all focus-visible:outline-2 focus-visible:outline-accent",
                    n.tone === "accent"
                      ? "border-accent bg-accent text-primary shadow-[3px_3px_0px_#0A1D56]"
                      : "border-line-dark bg-primary text-white shadow-[3px_3px_0px_#FFA500]"
                  )}
                >
                  <span className={cn(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
                    n.tone === "accent" ? "bg-primary text-accent" : "bg-white/10 text-white"
                  )}>
                    <CourseIcon name={c.icon} size={19} />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[13px] font-extrabold leading-tight">{c.title}</span>
                    <span className={cn("font-mono text-[10.5px] font-bold", n.tone === "accent" ? "text-primary/80" : "text-accent")}>
                      {lessons} leçons · {xp} XP
                    </span>
                  </span>
                </Link>
                {/* Info-bulle détaillée (survol + focus clavier) */}
                <div className="pointer-events-none absolute left-0 top-full z-20 mt-2 hidden w-64 rounded-xl border-2 border-line-dark bg-surface-light p-3 shadow-[4px_4px_0px_#0A1D56] group-focus-within:block group-hover:block dark:bg-[#111827]">
                  <p className="text-sm font-extrabold text-primary dark:text-white">{c.title}</p>
                  <p className="mt-1 line-clamp-2 text-xs leading-5 text-ink-muted dark:text-ink-dark-muted">{c.tagline}</p>
                  <dl className="mt-2 grid grid-cols-2 gap-1.5 font-mono text-[11px] font-bold">
                    <div className="rounded-md border border-line-light bg-surface-subtle px-2 py-1 dark:border-line-dark dark:bg-surface-dark">
                      <dt className="text-ink-muted dark:text-ink-dark-muted">Chapitres</dt>
                      <dd className="text-primary dark:text-accent">{c.chapters.length}</dd>
                    </div>
                    <div className="rounded-md border border-line-light bg-surface-subtle px-2 py-1 dark:border-line-dark dark:bg-surface-dark">
                      <dt className="text-ink-muted dark:text-ink-dark-muted">Leçons</dt>
                      <dd className="text-primary dark:text-accent">{lessons}</dd>
                    </div>
                    <div className="rounded-md border border-line-light bg-surface-subtle px-2 py-1 dark:border-line-dark dark:bg-surface-dark">
                      <dt className="text-ink-muted dark:text-ink-dark-muted">XP total</dt>
                      <dd className="flex items-center gap-1 text-accent"><IconBolt size={11} /> {xp}</dd>
                    </div>
                    <div className="rounded-md border border-line-light bg-surface-subtle px-2 py-1 dark:border-line-dark dark:bg-surface-dark">
                      <dt className="text-ink-muted dark:text-ink-dark-muted">Durée</dt>
                      <dd className="text-primary dark:text-accent">≈ {Math.max(1, Math.round((lessons * 10) / 60))} h</dd>
                    </div>
                  </dl>
                  {n.next.length > 0 && (
                    <p className="mt-2 text-[11px] font-semibold text-ink-muted dark:text-ink-dark-muted">
                      Débloque : {n.next.map(s => bySlug.get(s)?.title ?? s).join(", ")}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
