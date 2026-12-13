// ============================================================
// NERUVO — Sessions JWT sécurisées (jose) via cookie httpOnly
// Choix d'architecture : sessions maison plutôt que NextAuth v5
// (beta) — zéro dépendance instable, typage strict complet,
// compatible middleware Edge et PostgreSQL.
// ============================================================
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import type { SessionPayload } from "@/types/auth";

const COOKIE_NAME = "neruvo_session";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 jours

function secretKey(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.includes("remplace")) {
    // En dev uniquement : clé de repli. En prod, AUTH_SECRET est requis.
    if (process.env.NODE_ENV === "production") {
      throw new Error("AUTH_SECRET manquant — génère-le avec : openssl rand -base64 48");
    }
    return new TextEncoder().encode("neruvo-dev-secret-do-not-use-in-prod");
  }
  return new TextEncoder().encode(secret);
}

export async function createSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secretKey());
}

/** À appeler après login/register. Next 15 : cookies() est async. */
export async function setSessionCookie(payload: SessionPayload): Promise<void> {
  const token = await createSessionToken(payload);
  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: MAX_AGE,
    path: "/",
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

/** Lit et vérifie la session courante (null si absente/expirée). */
export async function getSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey());
    if (typeof payload.id !== "string" || typeof payload.email !== "string") return null;
    return {
      id: payload.id,
      email: payload.email,
      name: String(payload.name ?? ""),
      username: String(payload.username ?? ""),
      isPro: Boolean(payload.isPro),
    };
  } catch {
    return null;
  }
}

/** Variante pour les API routes (lit l'en-tête cookie sans le store async). */
export async function getSessionFromRequest(req: Request): Promise<SessionPayload | null> {
  const raw = req.headers.get("cookie") ?? "";
  const token = raw.split(";").map(s => s.trim()).find(s => s.startsWith(`${COOKIE_NAME}=`))?.slice(COOKIE_NAME.length + 1);
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey());
    if (typeof payload.id !== "string" || typeof payload.email !== "string") return null;
    return {
      id: payload.id,
      email: payload.email,
      name: String(payload.name ?? ""),
      username: String(payload.username ?? ""),
      isPro: Boolean(payload.isPro),
    };
  } catch {
    return null;
  }
}
