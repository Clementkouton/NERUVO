// ============================================================
// Route handlers images — servent les logos NERUVO depuis les
// constantes base64 de src/lib/logo-assets.ts (les binaires ne
// sont pas commités). Si des PNG sont présents dans public/images/,
// Next.js les sert en priorité : ces handlers ne sont alors qu'un
// repli automatique.
// ============================================================
import { NextResponse } from "next/server";
import { LOGO_LIGHT_PNG } from "@/lib/logo-assets";

export const runtime = "nodejs";

export async function GET() {
  const buffer = Buffer.from(LOGO_LIGHT_PNG, "base64");
  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
