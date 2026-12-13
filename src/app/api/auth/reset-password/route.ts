// POST /api/auth/reset-password — consomme un token hashé valable 1 h
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
import { hashToken } from "@/lib/certificate";

export const runtime = "nodejs";

const schema = z.object({ token: z.string().min(10), password: z.string().min(8).max(100) });

export async function POST(req: NextRequest) {
  try {
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) return NextResponse.json({ error: "Mot de passe invalide (8 caractères min.)" }, { status: 400 });
    const { token, password } = parsed.data;

    const record = await prisma.passwordResetToken.findUnique({ where: { tokenHash: hashToken(token) } });
    if (!record || record.usedAt || record.expiresAt < new Date()) {
      return NextResponse.json({ error: "Lien invalide ou expiré — demande-en un nouveau." }, { status: 400 });
    }

    await prisma.$transaction([
      prisma.user.update({ where: { id: record.userId }, data: { passwordHash: await hashPassword(password) } }),
      prisma.passwordResetToken.update({ where: { id: record.id }, data: { usedAt: new Date() } }),
    ]);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("reset-password:", err);
    return NextResponse.json({ error: "Erreur serveur — réessaie" }, { status: 500 });
  }
}
