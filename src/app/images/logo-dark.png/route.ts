// Voir logo-light.png/route.ts — repli SVG pour le logo sombre.
import { LOGO_DARK_SVG } from "@/lib/logo-assets";

export const runtime = "nodejs";

export async function GET() {
  return new Response(LOGO_DARK_SVG, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
