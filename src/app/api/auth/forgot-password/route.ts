// POST /api/auth/forgot-password — token hashé (1 h) + email Gmail
// Réponse identique que le compte existe ou non (anti-énumération).
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { generateResetToken, hashToken } from "@/lib/certificate";
import { sendPasswordResetEmail } from "@/lib/mailer";

export const runtime = "nodejs";

const schema = z.object({ email: z.string().trim().toLowerCase().email() });

export async function POST(req: NextRequest) {
  try {
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) return NextResponse.json({ ok: true });
    const { email } = parsed.data;

    const user = await prisma.user.findUnique({ where: { email } });
    if (user) {
      // Invalide les tokens précédents puis crée le nouveau (hashé, jamais en clair)
      await prisma.passwordResetToken.updateMany({
        where: { userId: user.id, usedAt: null },
        data: { usedAt: new Date() },
      });
      const token = generateResetToken();
      await prisma.passwordResetToken.create({
        data: { userId: user.id, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + 3_600_000) },
      });
      const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(/\/$/, "");
      const resetUrl = `${appUrl}/reset-password?token=${token}`;
      // Non bloquant : l'utilisateur répond OK même si SMTP est indisponible
      sendPasswordResetEmail(email, resetUrl).catch(err => console.error("Email reset échoué :", err));
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("forgot-password:", err);
    return NextResponse.json({ ok: true });
  }
}
