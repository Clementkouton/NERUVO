// POST /api/webhooks/saspay — webhook signé HMAC-SHA256 (idempotent)
// 1) Corps brut vérifié (timingSafeEqual) ; 2) Payment COMPLETED/FAILED ;
// 3) Activation isPro + proExpiresAt ; 4) Reçu email Gmail.
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifySasPaySignature, parseSasPayWebhook, type SasPayWebhookPayload } from "@/lib/saspay";
import { sendPaymentReceiptEmail } from "@/lib/mailer";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const raw = await req.text();
  const signature = req.headers.get("x-saspay-signature") ?? "";

  if (!verifySasPaySignature(raw, signature)) {
    return NextResponse.json({ error: "Signature invalide" }, { status: 401 });
  }

  let payload: SasPayWebhookPayload;
  try {
    payload = JSON.parse(raw) as SasPayWebhookPayload;
  } catch {
    return NextResponse.json({ error: "JSON invalide" }, { status: 400 });
  }

  const parsed = parseSasPayWebhook(payload);
  const payment = await prisma.payment.findUnique({
    where: { reference: parsed.reference },
    include: { user: true },
  });
  if (!payment) return NextResponse.json({ error: "Paiement inconnu" }, { status: 404 });

  // IDEMPOTENCE : un paiement déjà traité ne déclenche rien de nouveau
  if (payment.status === "COMPLETED") {
    return NextResponse.json({ received: true, idempotent: true });
  }

  const status = parsed.ok ? "COMPLETED" : "FAILED";

  await prisma.$transaction([
    prisma.payment.update({
      where: { id: payment.id },
      data: {
        status,
        transactionId: parsed.transactionId || payment.transactionId,
        metadata: { ...(payment.metadata as object), webhookAt: new Date().toISOString() },
      },
    }),
    ...(parsed.ok
      ? [
          prisma.user.update({
            where: { id: payment.userId },
            data: {
              isPro: true,
              // Mensuel : +30 jours ; à vie : null (aucune expiration)
              proExpiresAt: payment.planType === "MONTHLY" ? new Date(Date.now() + 30 * 86_400_000) : null,
            },
          }),
        ]
      : []),
  ]);

  if (parsed.ok) {
    sendPaymentReceiptEmail(
      payment.user.email,
      payment.user.name,
      `${payment.amount} FCFA`,
      payment.reference,
      payment.planType
    ).catch(err => console.error("Email reçu SasPay échoué :", err));
  }

  return NextResponse.json({ received: true });
}
