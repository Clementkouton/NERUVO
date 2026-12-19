import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  // Le linting est géré hors build (outils CI) pour garder `next build` rapide.
  eslint: { ignoreDuringBuilds: true },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
  // Masque l'icône flottante Next.js (bouton « N ») en bas à gauche :
  // elle chevauchait le panneau de validation de l'IDE et les cartes.
  devIndicators: false,
  webpack: (config) => {
    // Compat temporaire : `@tabler/icons-react` n'est PAS installée ;
    // résolution vers le shim Papicons (@/lib/tabler-compat) pendant la
    // migration progressive des imports vers @/lib/icons. Le typage TS
    // correspondant est assuré par l'alias `paths` du tsconfig.json.
    // À retirer avec le shim une fois la migration terminée.
    config.resolve.alias["@tabler/icons-react"] = path.resolve(
      __dirname,
      "src/lib/tabler-compat.tsx",
    );
    return config;
  },
};

export default nextConfig;
