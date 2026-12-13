// Middleware Edge : protège l'espace apprenant. Vérification JWT via
// jose (compatible Edge) — zéro accès base de données ici.
import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";

const PROTECTED = ["/dashboard", "/courses", "/learn", "/certificates", "/practice", "/builds", "/leaderboard", "/settings", "/pricing/checkout"];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isProtected = PROTECTED.some(p => pathname === p || pathname.startsWith(`${p}/`));
  if (!isProtected) return NextResponse.next();

  const token = req.cookies.get("neruvo_session")?.value;
  if (!token) return redirectToLogin(req);

  try {
    const secret = process.env.AUTH_SECRET;
    const key = new TextEncoder().encode(
      secret && !secret.includes("remplace") ? secret : "neruvo-dev-secret-do-not-use-in-prod"
    );
    await jwtVerify(token, key);
    return NextResponse.next();
  } catch {
    return redirectToLogin(req);
  }
}

function redirectToLogin(req: NextRequest) {
  const url = new URL("/login", req.url);
  url.searchParams.set("next", req.nextUrl.pathname);
  const res = NextResponse.redirect(url);
  res.cookies.delete("neruvo_session");
  return res;
}

export const config = {
  matcher: ["/dashboard/:path*", "/courses/:path*", "/learn/:path*", "/certificates/:path*", "/practice/:path*", "/builds/:path*", "/leaderboard/:path*", "/settings/:path*"],
};
