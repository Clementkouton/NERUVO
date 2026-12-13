// ============================================================
// NERUVO — Passerelle de paiement SasPay (src/lib/saspay.ts)
// Audit v2 : import ESM de node:crypto (require interdit en ESM),
// accès paresseux aux variables d'environnement (plus de crash
// à l'import si .env incomplet), typage strict conservé.
// Dépendances : zéro (fetch natif + crypto Node)
// ============================================================
import crypto from "node:crypto";

export type PlanType = "MONTHLY" | "LIFETIME";

export interface SasPayCheckoutResult {
  paymentUrl: string;
  reference: string;
  transactionId: string;
}

export interface SasPayWebhookPayload {
  event: "payment.completed" | "payment.failed";
  reference: string;
  transactionId: string;
  amount: number;
  currency: string;
  metadata?: Record<string, unknown>;
}

export interface SasPayConfig {
  apiKey: string;
  merchantId: string;
  baseUrl: string;
  webhookSecret: string;
}

/** Lecture paresseuse : ne plante qu'au moment où on s'en sert vraiment. */
export function getSasPayConfig(): SasPayConfig {
  const cfg = {
    apiKey: process.env.SASPAY_API_KEY ?? "",
    merchantId: process.env.SASPAY_MERCHANT_ID ?? "",
    baseUrl: (process.env.SASPAY_BASE_URL ?? "https://api.saspay.com/v1").replace(/\/$/, ""),
    webhookSecret: process.env.SASPAY_WEBHOOK_SECRET ?? "",
  };
  if (!cfg.apiKey || !cfg.merchantId || !cfg.webhookSecret) {
    throw new Error("Configuration SasPay incomplète — renseigne SASPAY_API_KEY, SASPAY_MERCHANT_ID et SASPAY_WEBHOOK_SECRET dans .env");
  }
  return cfg;
}

/** Montants en FCFA (XOF). Pro mensuel 5 000, accès à vie 25 000. */
export const PLAN_PRICES: Record<PlanType, number> = {
  MONTHLY: 5000,
  LIFETIME: 25000,
};

/** Génère une référence unique côté NERUVO (affichée à l'apprenant). */
export function buildReference(): string {
  const rand = crypto.randomBytes(5).toString("hex").toUpperCase();
  return `NRV-${rand}`;
}

/**
 * Crée une session de paiement SasPay.
 * Appelé par POST /api/payments/saspay/checkout APRÈS avoir inséré
 * la ligne Payment (statut PENDING) en base PostgreSQL.
 */
export async function createSasPayCheckout(
  params: {
    reference: string;
    amount: number;
    planType: PlanType;
    customerEmail: string;
    successUrl: string;
    cancelUrl: string;
  },
  cfg: SasPayConfig = getSasPayConfig()
): Promise<SasPayCheckoutResult> {
  const res = await fetch(`${cfg.baseUrl}/payments`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${cfg.apiKey}`,
      "X-Merchant-Id": cfg.merchantId,
    },
    body: JSON.stringify({
      reference: params.reference,
      amount: params.amount,
      currency: "XOF",
      description: `NERUVO Pro — plan ${params.planType === "LIFETIME" ? "à vie" : "mensuel"}`,
      customer: { email: params.customerEmail },
      callback_url: params.successUrl,
      return_url: params.cancelUrl,
      payment_methods: ["mobile_money", "card"],
    }),
    signal: AbortSignal.timeout(20_000),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`SasPay checkout échoué (${res.status}) : ${body.slice(0, 200)}`);
  }

  const data = (await res.json()) as { id: string; payment_url: string };
  if (!data.payment_url) throw new Error("SasPay n'a pas renvoyé de payment_url");
  return { paymentUrl: data.payment_url, reference: params.reference, transactionId: data.id };
}

/**
 * Vérifie l'authenticité d'un webhook SasPay.
 * SasPay signe le corps brut avec HMAC-SHA256 + secret partagé,
 * transmis dans l'en-tête "x-saspay-signature".
 */
export function verifySasPaySignature(rawBody: string, receivedSignature: string): boolean {
  const secret = process.env.SASPAY_WEBHOOK_SECRET ?? "";
  if (!secret) {
    console.error("SASPAY_WEBHOOK_SECRET manquant — webhook refusé");
    return false;
  }
  const expected = crypto.createHmac("sha256", secret).update(rawBody, "utf8").digest("hex");
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(receivedSignature || "", "utf8");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/** Traite un webhook confirmé (déjà vérifié). */
export function parseSasPayWebhook(
  payload: SasPayWebhookPayload
): { ok: boolean; reference: string; transactionId: string; planType: PlanType | null } {
  if (payload.event !== "payment.completed") {
    return { ok: false, reference: payload.reference, transactionId: payload.transactionId, planType: null };
  }
  const planType = (payload.metadata?.planType as PlanType) ?? null;
  return { ok: true, reference: payload.reference, transactionId: payload.transactionId, planType };
}
