// Voir logo-light.png/route.ts — repli base64 pour le logo sombre.
import { NextResponse } from "next/server";
import { LOGO_DARK_PNG } from "@/lib/logo-assets";

export const runtime = "nodejs";

export async function GET() {
  const buffer = Buffer.from(LOGO_DARK_PNG, "base64");
  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
