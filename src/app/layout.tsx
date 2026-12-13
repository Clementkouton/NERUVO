import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "NERUVO — Apprends à coder par la pratique", template: "%s · NERUVO" },
  description:
    "Plateforme d'apprentissage gamifiée du code : 26 parcours interactifs (Python, Web, SQL, Data Science…), exécution 100 % navigateur et Mentor IA Groq qui ne donne jamais la solution.",
  icons: { icon: "/images/icon-mark.png" },
};

export const viewport: Viewport = {
  themeColor: "#0A1D56",
  width: "device-width",
  initialScale: 1,
};

// Script inline anti-FOUC : applique le thème avant la première peinture.
const themeInit = `try{var t=localStorage.getItem("neruvo-theme");var d=t?t==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;if(d)document.documentElement.classList.add("dark");}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap"
          rel="stylesheet"
        />
        <script dangerouslySetInnerHTML={{ __html: themeInit }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
