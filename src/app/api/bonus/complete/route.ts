// ============================================================
// POST /api/bonus/complete — XP bonus défis /practice (+5) et
// projets /builds (+50).
// Sécurité : la réponse (défi) et le code (projet) sont REVALIDÉS
// côté serveur avec les motifs du catalogue — impossible d'obtenir
// des XP sans réussir réellement l'exercice. Idempotence garantie
// par BonusCompletion @@unique([userId, kind, refSlug]).
// ============================================================
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionFromRequest } from "@/lib/session";
import { lvlOf, nextStreak } from "@/lib/xp";
import { PRACTICE_BY_SLUG } from "@/data/practice";
import { BUILD_BY_SLUG } from "@/data/builds";
import { checkPractice } from "@/lib/practice-check";

export const runtime = "nodejs";

const schema = z.object({
  kind: z.enum(["practice", "build"]),
  refSlug: z.string().min(1).max(80),
  answer: z.string().max(8_000).optional(),
  code: z.string().max(20_000).optional(),
  passed: z.boolean().optional(),
});

/** Re-teste les motifs d'un projet côté serveur (comme validate.ts). */
function patternsOk(patterns: string[], text: string): boolean {
  if (!patterns.length) return true;
  return patterns.every(p => {
    try {
      return new RegExp(p, "m").test(text);
    } catch {
      return false;
    }
  });
}

export async function POST(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Requête invalide" }, { status: 400 });
  const { kind, refSlug, answer, code } = parsed.data;

  const user = await prisma.user.findUnique({ where: { id: session.id } });
  if (!user) return NextResponse.json({ error: "Utilisateur introuvable" }, { status: 404 });

  // 1) Résolution du défi/projet + validation serveur
  let xpAward = 0;
  if (kind === "practice") {
    const ex = PRACTICE_BY_SLUG[refSlug];
    if (!ex) return NextResponse.json({ error: "Défi inconnu" }, { status: 404 });
    const results = checkPractice(ex, answer ?? "");
    if (!results.every(Boolean)) {
      return NextResponse.json(
        { error: "La réponse ne satisfait pas tous les critères — réessaie.", checks: ex.checks, results },
        { status: 422 }
      );
    }
    xpAward = ex.xp;
  } else {
    const build = BUILD_BY_SLUG[refSlug];
    if (!build) return NextResponse.json({ error: "Projet inconnu" }, { status: 404 });
    const patterns = build.validationRules.patterns ?? [];
    if (!code || !patternsOk(patterns, code)) {
      return NextResponse.json(
        { error: "Le code du projet ne satisfait pas encore tous les critères." },
        { status: 422 }
      );
    }
    xpAward = build.xp;
  }

  // 2) Idempotence : une seule récompense par (user, kind, slug)
  const existing = await prisma.bonusCompletion.findUnique({
    where: { userId_kind_refSlug: { userId: user.id, kind, refSlug } },
  });
  if (existing) {
    return NextResponse.json({
      already: true,
      xpGained: 0,
      xp: user.xp,
      level: user.level,
      levelUp: false,
      streak: user.streak,
      newBadges: [],
      certificateCode: null,
    });
  }

  // 3) Crédit XP + streak + niveau (formule 200 XP / niveau)
  const streakInfo = nextStreak(user.streak, user.lastActiveAt);
  const newXp = user.xp + xpAward;
  const newLevel = lvlOf(newXp);
  const updated = await prisma.user.update({
    where: { id: user.id },
    data: { xp: newXp, level: newLevel, streak: streakInfo.streak, lastActiveAt: streakInfo.lastActiveAt },
  });
  await prisma.bonusCompletion.create({
    data: { userId: user.id, kind, refSlug, xpAwarded: xpAward },
  });

  return NextResponse.json({
    already: false,
    xpGained: xpAward,
    xp: updated.xp,
    level: updated.level,
    levelUp: newLevel > user.level,
    streak: updated.streak,
    newBadges: [],
    certificateCode: null,
  });
}
