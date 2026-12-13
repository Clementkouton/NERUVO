// POST /api/payments/saspay/checkout — crée un Payment PENDING (PostgreSQL)
// puis retourne l'URL de redirection SasPay.
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getSessionFromRequest } from "@/lib/session";
import { buildReference, createSasPayCheckout, getSasPayConfig, PLAN_PRICES, type PlanType } from "@/lib/saspay";

export const runtime = "nodejs";

const schema = z.object({ planType: z.enum(["MONTHLY", "LIFETIME"]) });

export async function POST(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Plan invalide" }, { status: 400 });
  const planType: PlanType = parsed.data.planType;

  try {
    const cfg = getSasPayConfig();
    const user = await prisma.user.findUnique({ where: { id: session.id } });
    if (!user) return NextResponse.json({ error: "Utilisateur introuvable" }, { status: 404 });

    const amount = PLAN_PRICES[planType];
    const reference = buildReference();

    // 1) Payment PENDING en PostgreSQL d'abord (source de vérité du tunnel)
    await prisma.payment.create({
      data: {
        userId: user.id,
        reference,
        transactionId: reference, // temporaire : remplacé par l'id SasPay au webhook
        amount,
        currency: "XOF",
        planType,
        status: "PENDING",
        metadata: { initiatedFrom: "/pricing", email: user.email },
      },
    });

    // 2) Session SasPay
    const appUrl = (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(/\/$/, "");
    const result = await createSasPayCheckout(
      {
        reference,
        amount,
        planType,
        customerEmail: user.email,
        successUrl: `${appUrl}/dashboard?payment=success`,
        cancelUrl: `${appUrl}/pricing?payment=cancelled`,
      },
      cfg
    );

    // 3) On stocke l'id réel retourné par SasPay
    await prisma.payment.update({
      where: { reference },
      data: { transactionId: result.transactionId },
    });

    return NextResponse.json({ paymentUrl: result.paymentUrl, reference }, { status: 201 });
  } catch (err) {
    console.error("saspay checkout:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Paiement indisponible — réessaie" },
      { status: 502 }
    );
  }
}
