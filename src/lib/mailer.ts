// ============================================================
// NERUVO — Service email transactionnel Gmail (src/lib/mailer.ts)
// Audit v2 : transporteur créé paresseusement (plus de crash à
// l'import si GMAIL_* est absent), adresse expéditeur sûre,
// timeouts SMTP. 4 templates HTML responsives, charte NERUVO
// stricte (#0A1D56 / #FFA500, zéro dégradé), compatible email.
// ============================================================
import nodemailer from "nodemailer";
import type { Transporter } from "nodemailer";

const NAVY = "#0A1D56";
const AMBER = "#FFA500";
const MUTED = "#5B6B85";
const BORDER = "#DCE2EC";
const APP_URL = () => (process.env.NEXT_PUBLIC_APP_URL ?? "https://neruvo.app").replace(/\/$/, "");

let cachedTransporter: Transporter | null = null;

function getTransporter(): Transporter {
  if (cachedTransporter) return cachedTransporter;
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  if (!user || !pass) throw new Error("Configuration Gmail incomplète — renseigne GMAIL_USER et GMAIL_APP_PASSWORD dans .env");
  cachedTransporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
  });
  return cachedTransporter;
}

async function send(to: string, subject: string, html: string): Promise<void> {
  const user = process.env.GMAIL_USER ?? "bonjour@neruvo.app";
  await getTransporter().sendMail({ from: `"NERUVO" <${user}>`, to, subject, html });
}

function shell(title: string, bodyHtml: string): string {
  const logoUrl = `${APP_URL()}/images/logo-dark.png`;
  return `<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body style="margin:0;padding:0;background:#F4F6FA;font-family:Arial,Helvetica,sans-serif;">
<div style="max-width:560px;margin:0 auto;background:#FFFFFF;border:2px solid ${BORDER};">
  <div style="background:${NAVY};padding:22px 30px;">
    <img src="${logoUrl}" alt="NERUVO" width="140" style="border:0;display:block;">
  </div>
  <div style="padding:30px;color:#101A3C;font-size:15px;line-height:1.7;">
    <h2 style="margin:0 0 14px;color:${NAVY};font-size:20px;">${title}</h2>
    ${bodyHtml}
  </div>
  <div style="padding:18px 30px;border-top:2px solid ${BORDER};color:${MUTED};font-size:12px;">
    NERUVO — Apprends à coder par la pratique, guidé par un Mentor IA.<br>
    Tu reçois cet email car tu as un compte sur neruvo.app.
  </div>
</div></body></html>`;
}

function button(url: string, label: string): string {
  return `<a href="${url}" style="display:inline-block;background:${AMBER};color:${NAVY};font-weight:bold;text-decoration:none;padding:12px 26px;border-radius:10px;margin:8px 0;">${label}</a>`;
}

/** 1. Email de bienvenue après inscription. */
export async function sendWelcomeEmail(to: string, name: string): Promise<void> {
  await send(to, "Bienvenue sur NERUVO 🎓 — ton guide de démarrage", shell(
    `Bienvenue sur NERUVO, ${escapeHtml(name)} ! 🎓`,
    `<p>Ton compte est prêt. Voici ton guide de démarrage en 3 étapes :</p>
     <ol>
       <li><b>Choisis un parcours</b> : Python, HTML/CSS, JavaScript, SQL, Git…</li>
       <li><b>Code directement dans ton navigateur</b> : aucun logiciel à installer.</li>
       <li><b>Bloque ton mentor</b> : le Mentor IA Groq t'explique tes erreurs sans jamais donner la réponse.</li>
     </ol>
     <p>Chaque leçon réussie te rapporte des <b style="color:${AMBER};">XP</b>, ta série de jours (<b>streak</b>) grandit et des badges t'attendent.</p>
     ${button(`${APP_URL()}/dashboard`, "Commencer maintenant")}
     <p style="color:${MUTED};font-size:13px;">Tu commences avec le plan <b>Explorateur</b> : gratuit pour toujours.</p>`
  ));
}

/** 2. Email de réinitialisation de mot de passe (token hashé 1 h en PostgreSQL). */
export async function sendPasswordResetEmail(to: string, resetUrl: string): Promise<void> {
  await send(to, "Réinitialisation de ton mot de passe NERUVO", shell(
    "Réinitialisation de ton mot de passe",
    `<p>Tu as demandé une réinitialisation de mot de passe. Ce lien sécurisé est valable <b>1 heure</b> :</p>
     ${button(resetUrl, "Choisir un nouveau mot de passe")}
     <p style="color:${MUTED};font-size:13px;">Si tu n'es pas à l'origine de cette demande, ignore cet email — ton mot de passe actuel reste valable.</p>`
  ));
}

/** 3. Reçu de paiement SasPay + confirmation d'activation NERUVO Pro. */
export async function sendPaymentReceiptEmail(
  to: string, name: string, amount: string, reference: string, plan: "MONTHLY" | "LIFETIME"
): Promise<void> {
  await send(to, `Bienvenue dans NERUVO ${plan === "LIFETIME" ? "à vie" : "Pro"} ! 👑`, shell(
    `Merci ${escapeHtml(name)} — ton paiement est confirmé !`,
    `<p>Ton paiement <b>SasPay</b> est validé et ton accès Pro est <b>immédiatement actif</b>.</p>
     <table style="width:100%;border-collapse:collapse;font-size:14px;">
       <tr><td style="padding:8px 0;border-bottom:1.5px solid ${BORDER};color:${MUTED};">Référence</td><td style="padding:8px 0;border-bottom:1.5px solid ${BORDER};text-align:right;"><b>${escapeHtml(reference)}</b></td></tr>
       <tr><td style="padding:8px 0;border-bottom:1.5px solid ${BORDER};color:${MUTED};">Montant</td><td style="padding:8px 0;border-bottom:1.5px solid ${BORDER};text-align:right;"><b>${escapeHtml(amount)}</b></td></tr>
       <tr><td style="padding:8px 0;border-bottom:1.5px solid ${BORDER};color:${MUTED};">Plan</td><td style="padding:8px 0;border-bottom:1.5px solid ${BORDER};text-align:right;"><b>${plan === "LIFETIME" ? "Pro à vie" : "Pro mensuel"}</b></td></tr>
       <tr><td style="padding:8px 0;color:${MUTED};">Statut</td><td style="padding:8px 0;text-align:right;color:#16A34A;font-weight:bold;">PAYÉ</td></tr>
     </table>
     ${button(`${APP_URL()}/dashboard`, "Retrouver ton tableau de bord")}`
  ));
}

/** 4. Félicitations de fin de parcours + lien vers le certificat vérifiable. */
export async function sendCertificateEmail(
  to: string, name: string, courseTitle: string, verificationUrl: string
): Promise<void> {
  await send(to, `Félicitations, ${escapeHtml(name)} ! Certificat décerné 🏆`, shell(
    "Certificat officiel décerné 🏆",
    `<p>Tu viens de terminer l'intégralité du parcours <b>${escapeHtml(courseTitle)}</b>. Ton certificat officiel NERUVO est prêt :</p>
     ${button(verificationUrl, "Voir mon certificat")}
     <p style="color:${MUTED};font-size:13px;">Chaque certificat possède un code de vérification public (format NRV-XXXX-XXXX), vérifiable sur neruvo.app/verify.</p>`
  ));
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
