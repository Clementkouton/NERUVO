// PATCH /api/account/profile — modification du nom et du pseudo.
// La session JWT est recalculée après mise à jour pour rester cohérente.
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionFromRequest, setSessionCookie } from "@/lib/session";

export const runtime = "nodejs";

const schema = z.object({
  name: z.string().trim().min(2).max(60),
  username: z.string().trim().min(3).max(30).regex(/^[a-zA-Z0-9_-]+$/, "Lettres, chiffres et tirets uniquement"),
});

export async function PATCH(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Nom (2+ caractères) ou pseudo invalide (3+ caractères, sans espaces)" }, { status: 400 });
  }
  const { name, username } = parsed.data;

  // Unicité du pseudo (hors compte courant)
  const clash = await prisma.user.findFirst({ where: { username, id: { not: session.id } } });
  if (clash) return NextResponse.json({ error: "Ce pseudo est déjà pris" }, { status: 409 });

  const user = await prisma.user.update({
    where: { id: session.id },
    data: { name, username },
    select: { id: true, email: true, name: true, username: true, isPro: true },
  });

  // Rafraîchit la session (le JWT embarque name/username)
  await setSessionCookie({ id: user.id, email: user.email, name: user.name, username: user.username, isPro: user.isPro });

  return NextResponse.json({ ok: true, user: { name: user.name, username: user.username } });
}
