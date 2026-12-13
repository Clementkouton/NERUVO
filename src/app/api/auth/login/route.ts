// POST /api/auth/login — vérification bcrypt + session JWT
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/password";
import { setSessionCookie } from "@/lib/session";

export const runtime = "nodejs";

const schema = z.object({ email: z.string().trim().toLowerCase().email(), password: z.string().min(1) });

export async function POST(req: NextRequest) {
  try {
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success) return NextResponse.json({ error: "Email ou mot de passe invalide" }, { status: 400 });
    const { email, password } = parsed.data;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return NextResponse.json({ error: "Email ou mot de passe incorrect" }, { status: 401 });

    const ok = await verifyPassword(password, user.passwordHash);
    if (!ok) return NextResponse.json({ error: "Email ou mot de passe incorrect" }, { status: 401 });

    await prisma.user.update({ where: { id: user.id }, data: { lastActiveAt: new Date() } });
    await setSessionCookie({ id: user.id, email: user.email, name: user.name, username: user.username, isPro: user.isPro });
    return NextResponse.json({ user: { id: user.id, name: user.name } });
  } catch (err) {
    console.error("login:", err);
    return NextResponse.json({ error: "Erreur serveur — réessaie" }, { status: 500 });
  }
}
