"use client";

// ============================================================
// Graphique d'activité XP — barres empilées unies (#0A1D56 leçons,
// #FFA500 bonus) avec filtre « Cette semaine / Ce mois » et
// INFOBULLE DÉTAILLÉE au survol (leçons / bonus / total du jour).
// Style Finexy adapté en flat design zéro dégradé.
// ============================================================
import { useMemo, useState } from "react";
import { activitySeries, type ActivityPoint } from "@/lib/xp";
import { cn } from "@/lib/utils";

export interface CompletionDate { completedAt: Date | null }
export interface BonusDate { createdAt: Date; xpAwarded: number }

export function ActivityChart({ completions, bonuses }: { completions: CompletionDate[]; bonuses: BonusDate[] }) {
  const [granularity, setGranularity] = useState<"week" | "month">("week");
  const [hovered, setHovered] = useState<number | null>(null);

  const series: ActivityPoint[] = useMemo(
    // Dates sérialisées depuis le serveur → reconverties en Date locales.
    () => activitySeries(
      completions.map(c => ({ completedAt: c.completedAt ? new Date(c.completedAt) : null })),
      bonuses.map(b => ({ createdAt: new Date(b.createdAt), xpAwarded: b.xpAwarded })),
      granularity
    ),
    [completions, bonuses, granularity]
  );

  const maxY = Math.max(...series.map(s => s.total), 15);
  const weekTotal = series.reduce((s, p) => s + p.total, 0);
  const best = series.reduce((b, p) => (p.total > b.total ? p : b), series[0]);
  const activeDay = hovered != null ? series[hovered] : null;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Activité XP</h3>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {weekTotal} XP {granularity === "week" ? "cette semaine" : "ce mois"} — record : {best?.total ?? 0} XP le {best?.label ?? "—"} · 15 XP par leçon, +5 défis, +50 projets
          </p>
        </div>
        {/* Filtre Cette semaine / Ce mois */}
        <div className="flex rounded-xl border-2 border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-[#111827]">
          {(["week", "month"] as const).map(g => (
            <button
              key={g}
              onClick={() => setGranularity(g)}
              className={cn(
                "rounded-lg px-3 py-1.5 text-xs font-bold transition-colors",
                granularity === g
                  ? "bg-primary text-white dark:bg-accent dark:text-[#0A1D56]"
                  : "text-slate-600 hover:text-primary dark:text-slate-400 dark:hover:text-accent"
              )}
            >
              {g === "week" ? "Cette semaine" : "Ce mois"}
            </button>
          ))}
        </div>
      </div>

      {/* Barres empilées unies + infobulle détaillée */}
      <div className="relative mt-5">
        {activeDay && hovered != null && (
          <div
            className="pointer-events-none absolute bottom-full z-10 mb-2 w-44 rounded-xl border-2 border-line-dark bg-surface-light p-2.5 shadow-[3px_3px_0px_#0A1D56] dark:bg-[#111827]"
            style={{
              left: `${Math.min(Math.max(((hovered + 0.5) / series.length) * 100, 12), 82)}%`,
              transform: "translateX(-50%)",
            }}
            role="tooltip"
          >
            <p className="text-xs font-extrabold text-slate-900 dark:text-white">{granularity === "week" ? "Journée" : "Jour"} — {activeDay.label}</p>
            <dl className="mt-1.5 space-y-1 font-mono text-[11px] font-bold">
              <div className="flex items-center justify-between">
                <dt className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400"><span className="h-2.5 w-2.5 rounded-sm bg-primary" /> Leçons</dt>
                <dd className="text-slate-900 dark:text-white">{activeDay.lessonXp} XP</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400"><span className="h-2.5 w-2.5 rounded-sm bg-accent" /> Bonus</dt>
                <dd className="text-slate-900 dark:text-white">{activeDay.bonusXp} XP</dd>
              </div>
              <div className="flex items-center justify-between border-t-2 border-line-light pt-1 dark:border-line-dark">
                <dt className="text-slate-600 dark:text-slate-400">Total</dt>
                <dd className="text-accent">{activeDay.total} XP</dd>
              </div>
            </dl>
          </div>
        )}
        <div className="flex h-52 items-end gap-2.5 sm:gap-4">
          {series.map((p, i) => {
            const lessonH = (p.lessonXp / maxY) * 100;
            const bonusH = (p.bonusXp / maxY) * 100;
            return (
              <div
                key={p.key}
                className="flex flex-1 flex-col items-center gap-1.5"
                onMouseEnter={() => setHovered(i)}
                onMouseLeave={() => setHovered(h => (h === i ? null : h))}
              >
                <span className={cn(
                  "text-[11px] font-extrabold transition-colors",
                  hovered === i ? "text-accent" : "text-slate-700 dark:text-slate-300"
                )}>
                  {p.total || ""}
                </span>
                <div
                  className={cn(
                    "flex w-full flex-1 flex-col justify-end rounded-md transition-colors",
                    hovered === i && "bg-primary-50 dark:bg-[#161F33]"
                  )}
                >
                  <div className="xp-fill w-full rounded-t-md bg-accent" style={{ height: `${bonusH}%` }} />
                  <div className="xp-fill w-full bg-primary" style={{ height: `${lessonH}%`, borderRadius: bonusH > 0 ? 0 : "6px 6px 0 0" }} />
                </div>
                <span className="text-xs font-bold text-slate-500 dark:text-slate-400">{p.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Légende */}
      <div className="mt-4 flex items-center gap-5 text-xs font-semibold text-slate-600 dark:text-slate-400">
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm bg-primary" /> Leçons (15 XP)</span>
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm bg-accent" /> Bonus défis & projets</span>
      </div>
    </div>
  );
}
