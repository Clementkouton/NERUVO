"use client";

// ============================================================
// NitesGrid — grille visuelle des 30 jours du défi #30NitesOfCode.
// Cases validées = jaune unie #FFA500 ; case du jour = contour
// pointillé ; bouton « Valider ma journée » (une fois par jour,
// vérifié côté serveur).
// ============================================================
import { useState } from "react";
import {
  IconFlame,
  IconCircleCheck,
  IconTrophy,
  IconRotate,
} from "@/lib/icons";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface Props {
  authed: boolean;
  /** Index des cases déjà validées (1..30). */
  completedDays: number[];
  validatedToday: boolean;
  finished: boolean;
  /** La chaîne a été rompue : nouvelle tentative affichée. */
  chainBroken?: boolean;
}

export function NitesGrid({ authed, completedDays, validatedToday, finished, chainBroken }: Props) {
  const router = useRouter();
  const [done, setDone] = useState<Set<number>>(new Set(completedDays));
  const [todayDone, setTodayDone] = useState(validatedToday);
  const [isFinished, setIsFinished] = useState(finished);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);

  const completed = done.size;

  async function validate() {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/community/nites", { method: "POST" });
      if (res.status === 401) {
        window.location.href = "/login?next=/community/30-nites";
        return;
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Erreur");
      setDone(prev => new Set(prev).add(data.dayIndex));
      setTodayDone(true);
      setIsFinished(data.finished);
      setFlash(
        data.reset
          ? "Chaîne rompue — nouvelle tentative lancée. La régularité est ton meilleur allié !"
          : data.finished
            ? "30 jours consécutifs validés — badge « 30 Nites Of Code » débloqué !"
            : `Journée validée : case ${data.dayIndex}/30 remplie (+${data.xpGained} XP).`
      );
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card-flat p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="flex items-center gap-2 text-base font-extrabold text-ink-dark dark:text-ink-on-dark">
          <IconFlame size={20} className="text-accent" /> Ma grille — {completed}/30 jours
        </h3>
        {isFinished && (
          <span className="flex items-center gap-1.5 rounded-xl border-2 border-accent bg-accent px-3 py-1.5 text-xs font-extrabold text-primary">
            <IconTrophy size={14} /> Défi terminé !
          </span>
        )}
      </div>

      {/* Grille 30 cases (6 × 5) */}
      <div className="mt-4 grid grid-cols-6 gap-2.5 sm:grid-cols-10">
        {Array.from({ length: 30 }, (_, i) => i + 1).map(day => {
          const filled = done.has(day);
          const isTodaySlot = !filled && !todayDone && authed && day === completed + 1;
          return (
            <div
              key={day}
              title={filled ? `Jour ${day} validé` : `Jour ${day}`}
              className={cn(
                "flex aspect-square items-center justify-center rounded-xl border-2 text-xs font-extrabold transition-colors",
                filled
                  ? "border-accent bg-accent text-primary"
                  : isTodaySlot
                    ? "border-dashed border-accent bg-accent-soft text-primary dark:bg-[#161F33] dark:text-accent"
                    : "border-line-light bg-surface-subtle text-ink-muted dark:border-line-dark dark:bg-surface-dark dark:text-ink-dark-muted"
              )}
            >
              {filled ? <IconCircleCheck size={18} /> : day}
            </div>
          );
        })}
      </div>

      {/* Actions */}
      <div className="mt-5">
        {!authed ? (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-dashed border-line-light p-4 dark:border-line-dark">
            <p className="flex items-center gap-1.5 text-sm font-semibold text-ink-muted">
              <IconFlame size={16} className="text-accent" /> Connecte-toi pour remplir tes propres cases (+5 XP par jour).
            </p>
            <Button href="/login?next=/community/30-nites" variant="accent" size="sm">
              Se connecter
            </Button>
          </div>
        ) : isFinished ? (
          <p className="flex items-center gap-2 rounded-xl border-2 border-accent bg-accent-soft p-4 text-sm font-bold text-primary dark:bg-[#161F33] dark:text-accent">
            <IconTrophy size={18} /> 30 jours consécutifs de code — tu as rejoint le club très fermé des finishers. Respect !
          </p>
        ) : todayDone ? (
          <p className="flex items-center gap-2 rounded-xl border-2 border-line-light bg-surface-subtle p-4 text-sm font-bold text-ink-muted dark:border-line-dark dark:bg-surface-dark">
            <IconCircleCheck size={18} className="text-semantic-success" /> Journée du jour validée — reviens demain pour la case suivante !
          </p>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Button size="md" variant="accent" onClick={() => void validate()} disabled={busy}>
              {busy ? <IconRotate size={17} className="animate-spin" /> : <IconFlame size={17} />}
              Valider ma journée de code (+5 XP)
            </Button>
            {chainBroken && (
              <span className="text-xs font-semibold text-ink-muted">Nouvelle tentative — la grille a été remise à zéro.</span>
            )}
          </div>
        )}
        {error && <p className="mt-2 text-xs font-semibold text-semantic-error">{error}</p>}
        {flash && (
          <p className="mt-2 flex items-center gap-1.5 text-xs font-bold text-semantic-success">
            <IconCircleCheck size={14} /> {flash}
          </p>
        )}
      </div>
    </div>
  );
}
