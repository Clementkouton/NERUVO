// ============================================================
// POST /api/community/posts — publier une avancée sur le fil
// communautaire (authentification requise, longueur bornée).
// ============================================================
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionFromRequest } from "@/lib/session";

export const runtime = "nodejs";

const schema = z.object({
  title: z.string().trim().max(120).optional(),
  body: z.string().trim().min(10, "Minimum 10 caractères").max(2_000, "Maximum 2 000 caractères"),
});

export async function POST(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Requête invalide" }, { status: 400 });
  }

  const post = await prisma.communityPost.create({
    data: { userId: session.id, title: parsed.data.title ?? "", body: parsed.data.body },
  });

  return NextResponse.json({ ok: true, id: post.id }, { status: 201 });
}
