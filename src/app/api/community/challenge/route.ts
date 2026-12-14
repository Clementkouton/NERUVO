// ============================================================
// POST /api/community/challenge — soumission au Défi Mensuel.
// Idempotence : ChallengeSubmission @@unique([userId, monthKey]).
// La première soumission valide du mois crédite 100 XP + le badge
// « Défieur du Mois » (via creditXpAndBadge).
// ============================================================
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionFromRequest } from "@/lib/session";
import { creditXpAndBadge } from "@/lib/award";
import { monthKey } from "@/lib/time";
import { currentChallenge } from "@/data/challenge";

export const runtime = "nodejs";

const schema = z.object({
  repoUrl: z
    .string()
    .trim()
    .url("L'URL du dépôt est invalide")
    .max(300)
    .refine(u => /^https?:\/\//.test(u), "L'URL doit commencer par https://"),
  notes: z.string().trim().max(500).optional(),
});

export async function POST(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Requête invalide" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.id },
    select: { id: true, xp: true, level: true, streak: true },
  });
  if (!user) return NextResponse.json({ error: "Utilisateur introuvable" }, { status: 404 });

  const key = monthKey();
  const challenge = currentChallenge();

  // Idempotence : une seule soumission (et une seule récompense) par mois
  const existing = await prisma.challengeSubmission.findUnique({
    where: { userId_monthKey: { userId: user.id, monthKey: key } },
    select: { id: true },
  });
  if (existing) {
    return NextResponse.json({ already: true, xpGained: 0, newBadges: [] }, { status: 200 });
  }

  await prisma.challengeSubmission.create({
    data: { userId: user.id, monthKey: key, repoUrl: parsed.data.repoUrl, notes: parsed.data.notes ?? "" },
  });

  const credit = await creditXpAndBadge(user.id, challenge.xpReward, "monthly-challenger");

  return NextResponse.json({
    ok: true,
    already: false,
    xpGained: challenge.xpReward,
    newBadges: credit.newBadges,
    xp: credit.xp,
    level: credit.level,
    levelUp: credit.levelUp,
  });
}
