// ============================================================
// NERUVO — Gamification : XP, niveaux, streak
// Formule identique au prototype (lvlOf) : 1 niveau / 200 XP.
// ============================================================
import type { User } from "@prisma/client";

export function lvlOf(xp: number): number {
  return Math.floor(xp / 200) + 1;
}

export function xpForLevel(level: number): number {
  return (level - 1) * 200;
}

export function levelProgress(xp: number): { level: number; current: number; needed: number; pct: number } {
  const level = lvlOf(xp);
  const base = xpForLevel(level);
  const current = xp - base;
  const needed = 200;
  return { level, current, needed, pct: Math.min(100, Math.round((current / needed) * 100)) };
}

/**
 * Met à jour le streak après une activité.
 * - même jour → inchangé ; hier → +1 ; sinon → 1.
 * Retourne le nouveau streak et lastActiveAt.
 */
export function nextStreak(streak: number, lastActiveAt: Date | null, now = new Date()): { streak: number; lastActiveAt: Date } {
  const day = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const today = day(now);
  if (lastActiveAt) {
    const last = day(lastActiveAt);
    if (today === last) return { streak: Math.max(streak, 1), lastActiveAt: now };
    if (today - last === 86_400_000) return { streak: streak + 1, lastActiveAt: now };
  }
  return { streak: 1, lastActiveAt: now };
}

/** Statistiques hebdomadaires (7 jours) pour le graphique du dashboard. */
export function weeklyActivity(
  completions: { completedAt: Date | null }[],
  now = new Date()
): { day: string; label: string; xp: number }[] {
  const labels = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
  const dayMs = 86_400_000;
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const daysOfWeek = (today.getDay() + 6) % 7; // lundi = 0
  const out: { day: string; label: string; xp: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const offset = i - (6 - daysOfWeek);
    const d = new Date(today.getTime() - i * dayMs);
    const next = new Date(d.getTime() + dayMs);
    const count = completions.filter(c => c.completedAt && c.completedAt >= d && c.completedAt < next).length;
    void offset;
    out.push({ day: d.toISOString().slice(0, 10), label: labels[(d.getDay() + 6) % 7], xp: count * 15 });
  }
  return out;
}

export interface ActivityPoint {
  /** Clé ISO (jour ou début de semaine). */
  key: string;
  label: string;
  /** XP gagnés via les leçons (15 XP / leçon). */
  lessonXp: number;
  /** XP bonus (pratique +5, builds +50). */
  bonusXp: number;
  total: number;
}

/**
 * Série d'activité détaillée pour le graphique empilé du dashboard Finexy.
 * - « week »  : 7 barres quotidiennes (Lun → Dim de la semaine en cours).
 * - « month » : 5 barres hebdomadaires (S-4 → semaine courante).
 */
export function activitySeries(
  completions: { completedAt: Date | null }[],
  bonuses: { createdAt: Date; xpAwarded: number }[],
  granularity: "week" | "month",
  now = new Date()
): ActivityPoint[] {
  const dayMs = 86_400_000;
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const buckets: { key: string; label: string; start: Date; end: Date }[] = [];

  if (granularity === "week") {
    const labels = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
    const mondayOffset = (today.getDay() + 6) % 7;
    const monday = new Date(today.getTime() - mondayOffset * dayMs);
    for (let i = 0; i < 7; i++) {
      const start = new Date(monday.getTime() + i * dayMs);
      buckets.push({ key: start.toISOString().slice(0, 10), label: labels[i], start, end: new Date(start.getTime() + dayMs) });
    }
  } else {
    const mondayOffset = (today.getDay() + 6) % 7;
    const currentMonday = new Date(today.getTime() - mondayOffset * dayMs);
    // S-4 → semaine courante (5 barres)
    for (let w = 4; w >= 0; w--) {
      const start = new Date(currentMonday.getTime() - w * 7 * dayMs);
      buckets.push({
        key: start.toISOString().slice(0, 10),
        label: w === 0 ? "Cette sem." : `S-${w}`,
        start,
        end: new Date(start.getTime() + 7 * dayMs),
      });
    }
  }

  return buckets.map(b => {
    const lessonXp = completions.filter(c => c.completedAt && c.completedAt >= b.start && c.completedAt < b.end).length * 15;
    const bonusXp = bonuses.filter(x => x.createdAt >= b.start && x.createdAt < b.end).reduce((s, x) => s + x.xpAwarded, 0);
    return { key: b.key, label: b.label, lessonXp, bonusXp, total: lessonXp + bonusXp };
  });
}

export type UserWithGamification = Pick<User, "xp" | "level" | "streak" | "lastActiveAt" | "isPro" | "proExpiresAt">;
