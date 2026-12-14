// ============================================================
// NERUVO — Crédit XP + badge (espace Communauté).
// Mêmes règles que /api/bonus/complete : formule 200 XP / niveau,
// streak mis à jour, badge crédité seulement s'il n'existe pas déjà.
// ============================================================
import { prisma } from "@/lib/prisma";
import { lvlOf, nextStreak } from "@/lib/xp";

export interface CreditResult {
  xp: number;
  level: number;
  levelUp: boolean;
  streak: number;
  /** Noms des badges nouveaux (vide si déjà possédés ou aucun). */
  newBadges: string[];
}

/**
 * Crédite des XP (niveau recalculé) et attribue un badge optionnel.
 * `badgeCode` : code du modèle Badge (ex. "monthly-challenger").
 */
export async function creditXpAndBadge(
  userId: string,
  xpAward: number,
  badgeCode?: string
): Promise<CreditResult> {
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: { xp: true, level: true, streak: true, lastActiveAt: true },
  });

  const streakInfo = nextStreak(user.streak, user.lastActiveAt);
  const newXp = user.xp + xpAward;
  const newLevel = lvlOf(newXp);
  const updated = await prisma.user.update({
    where: { id: userId },
    data: { xp: newXp, level: newLevel, streak: streakInfo.streak, lastActiveAt: streakInfo.lastActiveAt },
  });

  const newBadges: string[] = [];
  if (badgeCode) {
    const badge = await prisma.badge.findUnique({ where: { code: badgeCode } });
    if (badge) {
      const existing = await prisma.userBadge.findUnique({
        where: { userId_badgeId: { userId, badgeId: badge.id } },
        select: { id: true },
      });
      if (!existing) {
        await prisma.userBadge.create({ data: { userId, badgeId: badge.id } });
        newBadges.push(badge.name);
      }
    }
  }

  return { xp: updated.xp, level: updated.level, levelUp: newLevel > user.level, streak: updated.streak, newBadges };
}
