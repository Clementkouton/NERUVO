// ============================================================
// POST /api/community/posts/[id]/like — bascule « J'aime »
// (un like par utilisateur et par publication, idempotent via
// PostLike @@unique([postId, userId])).
// ============================================================
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionFromRequest } from "@/lib/session";

export const runtime = "nodejs";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSessionFromRequest(req);
  if (!session) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const { id } = await params;

  const post = await prisma.communityPost.findUnique({ where: { id }, select: { id: true } });
  if (!post) return NextResponse.json({ error: "Publication introuvable" }, { status: 404 });

  const existing = await prisma.postLike.findUnique({
    where: { postId_userId: { postId: id, userId: session.id } },
    select: { id: true },
  });

  if (existing) {
    await prisma.postLike.delete({ where: { id: existing.id } });
  } else {
    await prisma.postLike.create({ data: { postId: id, userId: session.id } });
  }

  const count = await prisma.postLike.count({ where: { postId: id } });
  return NextResponse.json({ ok: true, liked: !existing, count });
}
