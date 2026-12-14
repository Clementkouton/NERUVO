// ============================================================
// POST /api/community/posts/[id]/comments — commenter une
// publication du fil communautaire (authentification requise).
// ============================================================
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionFromRequest } from "@/lib/session";

export const runtime = "nodejs";

const schema = z.object({
  body: z.string().trim().min(2, "Minimum 2 caractères").max(500, "Maximum 500 caractères"),
});

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSessionFromRequest(req);
  if (!session) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const { id } = await params;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Requête invalide" }, { status: 400 });
  }

  const post = await prisma.communityPost.findUnique({ where: { id }, select: { id: true } });
  if (!post) return NextResponse.json({ error: "Publication introuvable" }, { status: 404 });

  const comment = await prisma.postComment.create({
    data: { postId: id, userId: session.id, body: parsed.data.body },
  });

  return NextResponse.json({ ok: true, id: comment.id }, { status: 201 });
}
