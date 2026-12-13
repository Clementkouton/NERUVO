import { createHash, randomBytes } from "node:crypto";

/** Code de certificat public : format NRV-XXXX-XXXX (alphabet sans ambiguïté). */
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generateVerificationCode(): string {
  const bytes = randomBytes(8);
  const chars = [...bytes].map(b => ALPHABET[b % ALPHABET.length]);
  return `NRV-${chars.slice(0, 4).join("")}-${chars.slice(4, 8).join("")}`;
}

/** Hash SHA-256 d'un token de réinitialisation (jamais stocké en clair). */
export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function generateResetToken(): string {
  return randomBytes(32).toString("base64url");
}
