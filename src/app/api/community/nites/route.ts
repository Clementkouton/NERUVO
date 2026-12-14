// ============================================================
// POST /api/community/nites — valider une journée de code du
// défi #30NitesOfCode (une case par jour calendaire maximum).
// Règles serveur :
//   • déjà validé aujourd'hui  → 429 « reviens demain »
//   • chaîne intacte (hier)    → case suivante
//   • chaîne rompue (> 1 jour) → nouvelle tentative, cases reset
//   • case 30 atteinte         → badge exclusif « 30 Nites Of Code »
// Récompense : +5 XP par case validée.
// ============================================================
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionFromRequest } from "@/lib/session";
import { creditXpAndBadge } from "@/lib/award";

export const runtime = "nodejs";

const XP_PER_DAY = 5;
const TOTAL_DAYS = 30;

function startOfDay(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

export async function POST(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const user = await prisma.user.findUnique({ where: { id: session.id } });
  if (!user) return NextResponse.json({ error: "Utilisateur introuvable" }, { status: 404 });

  const days = await prisma.niteDay.findMany({
    where: { userId: user.id },
    orderBy: { dayIndex: "asc" },
  });

  const todayKey = startOfDay(new Date());

  // 1) Déjà validé aujourd'hui ?
  if (days.some(d => startOfDay(d.completedAt) === todayKey)) {
    return NextResponse.json({ error: "Tu as déjà validé ta journée aujourd'hui — reviens demain !" }, { status: 429 });
  }

  // 2) Chaîne intacte ou rompue ?
  const last = days[days.length - 1];
  const chainBroken = last ? todayKey - startOfDay(last.completedAt) > 86_400_000 : false;
  const nextIndex = !last || chainBroken ? 1 : last.dayIndex + 1;

  if (chainBroken) {
    // Nouvelle tentative : les anciennes cases sont effacées (l'historique des
    // tentatives passées n'entre pas en compte dans les 30 jours consécutifs).
    await prisma.niteDay.deleteMany({ where: { userId: user.id } });
  }

  await prisma.niteDay.create({ data: { userId: user.id, dayIndex: nextIndex } });

  // 3) Récompense : +5 XP, badge à la case 30
  const credit = await creditXpAndBadge(user.id, XP_PER_DAY, nextIndex >= TOTAL_DAYS ? "nites-30" : undefined);

  return NextResponse.json({
    ok: true,
    dayIndex: nextIndex,
    totalDays: TOTAL_DAYS,
    finished: nextIndex >= TOTAL_DAYS,
    xpGained: XP_PER_DAY,
    newBadges: credit.newBadges,
    xp: credit.xp,
    level: credit.level,
    levelUp: credit.levelUp,
    reset: chainBroken,
  });
}
