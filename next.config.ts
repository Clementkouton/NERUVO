import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Le linting est géré hors build (outils CI) pour garder `next build` rapide.
  eslint: { ignoreDuringBuilds: true },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "**" }],
  },
  // Masque l'icône flottante Next.js (bouton « N ») en bas à gauche :
  // elle chevauchait le panneau de validation de l'IDE et les cartes.
  devIndicators: false,
};

export default nextConfig;
