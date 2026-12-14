// ============================================================
// Route handlers images — servent les logos NERUVO en SVG depuis
// les constantes de src/lib/logo-assets.ts (les binaires ne sont
// pas commités). Si des PNG sont présents dans public/images/,
// Next.js les sert en priorité : ces handlers ne sont alors qu'un
// repli automatique.
// ============================================================
import { LOGO_LIGHT_SVG } from "@/lib/logo-assets";

export const runtime = "nodejs";

export async function GET() {
  return new Response(LOGO_LIGHT_SVG, {
    headers: {
      "Content-Type": "image/svg+xml",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
