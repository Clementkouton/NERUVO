// POST /api/auth/register — création de compte + email de bienvenue
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
import { setSessionCookie } from "@/lib/session";
import { sendWelcomeEmail } from "@/lib/mailer";

export const runtime = "nodejs";

const schema = z.object({
  name: z.string().trim().min(2).max(60),
  username: z.string().trim().toLowerCase().min(3).max(24).regex(/^[a-z0-9_-]+$/, "pseudo : lettres, chiffres, tirets"),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8).max(100),
});

export async function POST(req: NextRequest) {
  try {
    const body = schema.safeParse(await req.json());
    if (!body.success) {
      return NextResponse.json({ error: body.error.issues[0]?.message ?? "Données invalides" }, { status: 400 });
    }
    const { name, username, email, password } = body.data;

    const existing = await prisma.user.findFirst({
      where: { OR: [{ email }, { username }] },
      select: { email: true, username: true },
    });
    if (existing) {
      const conflict = existing.email === email ? "Un compte existe déjà avec cet email." : "Ce pseudo est déjà pris.";
      return NextResponse.json({ error: conflict }, { status: 409 });
    }

    const user = await prisma.user.create({
      data: { name, username, email, passwordHash: await hashPassword(password) },
      select: { id: true, email: true, name: true, username: true, isPro: true },
    });

    // Email de bienvenue : jamais bloquant pour l'inscription
    sendWelcomeEmail(email, name).catch(err => console.error("Email bienvenue échoué :", err));

    await setSessionCookie({ id: user.id, email: user.email, name: user.name, username: user.username, isPro: user.isPro });
    return NextResponse.json({ user }, { status: 201 });
  } catch (err) {
    console.error("register:", err);
    return NextResponse.json({ error: "Erreur serveur — réessaie" }, { status: 500 });
  }
}
