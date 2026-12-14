// Voir logo-light.png/route.ts — repli SVG pour le favicon.
import { ICON_MARK_SVG } from "@/lib/logo-assets";

export const runtime = "nodejs";

export async function GET() {
  return new Response(ICON_MARK_SVG, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
