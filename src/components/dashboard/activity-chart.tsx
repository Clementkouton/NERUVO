"use client";

// ============================================================
// Graphique d'activité XP — barres empilées unies (#0A1D56 leçons,
// #FFA500 bonus) avec filtre « Cette semaine / Ce mois », style
// Finexy adapté en flat design zéro dégradé.
// ============================================================
import { useMemo, useState } from "react";
import { activitySeries, type ActivityPoint } from "@/lib/xp";
import { cn } from "@/lib/utils";

export interface CompletionDate { completedAt: Date | null }
export interface BonusDate { createdAt: Date; xpAwarded: number }

export function ActivityChart({ completions, bonuses }: { completions: CompletionDate[]; bonuses: BonusDate[] }) {
  const [granularity, setGranularity] = useState<"week" | "month">("week");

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

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white">Activité XP</h3>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {weekTotal} XP {granularity === "week" ? "cette semaine" : "ce mois"} — 15 XP par leçon, +5 bonus défis, +50 projets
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

      {/* Barres empilées unies */}
      <div className="mt-5 flex h-52 items-end gap-2.5 sm:gap-4">
        {series.map(p => {
          const lessonH = (p.lessonXp / maxY) * 100;
          const bonusH = (p.bonusXp / maxY) * 100;
          return (
            <div key={p.key} className="flex flex-1 flex-col items-center gap-1.5">
              <span className="text-[11px] font-extrabold text-slate-700 dark:text-slate-300">{p.total || ""}</span>
              <div className="flex w-full flex-1 flex-col justify-end" title={`${p.lessonXp} XP leçons + ${p.bonusXp} XP bonus`}>
                <div className="xp-fill w-full rounded-t-md bg-accent" style={{ height: `${bonusH}%` }} />
                <div className="xp-fill w-full bg-primary" style={{ height: `${lessonH}%`, borderRadius: bonusH > 0 ? 0 : "6px 6px 0 0" }} />
              </div>
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">{p.label}</span>
            </div>
          );
        })}
      </div>

      {/* Légende */}
      <div className="mt-4 flex items-center gap-5 text-xs font-semibold text-slate-600 dark:text-slate-400">
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm bg-primary" /> Leçons (15 XP)</span>
        <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm bg-accent" /> Bonus défis & projets</span>
      </div>
    </div>
  );
}
