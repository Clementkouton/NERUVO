import type { Config } from "tailwindcss";

/**
 * Charte NERUVO — FLAT DESIGN STRICT, zéro dégradé.
 * Couleurs unies uniquement ; aucune classe bg-gradient-* n'est autorisée.
 */
const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Bleu Nuit Primaire
        primary: {
          DEFAULT: "#0A1D56",
          hover: "#122D7E",
          soft: "#1B3A8F",
          50: "#EEF2FF",
          100: "#DCE4FA",
          200: "#B9C7F0",
          300: "#8FA5E2",
          400: "#5C7BCF",
          500: "#2E52B0",
          600: "#0A1D56",
          700: "#091A4C",
          800: "#081640",
          900: "#060F2C",
        },
        // Jaune Ambré Accent
        accent: {
          DEFAULT: "#FFA500",
          hover: "#E59400",
          soft: "#FFF3DC",
          100: "#FFF3DC",
          200: "#FFE7B3",
          300: "#FFD98A",
          400: "#FFA500",
          500: "#E59400",
          600: "#C67F00",
        },
        surface: {
          light: "#FFFFFF",
          subtle: "#F4F6FA",
          dark: "#090D16",
          "dark-subtle": "#111827",
        },
        line: {
          light: "#DCE2EC",
          dark: "#1E293B",
        },
        ink: {
          dark: "#101A3C",
          muted: "#5B6B85",
          "dark-muted": "#94A3B8",
          "on-dark": "#E7ECF7",
        },
        semantic: {
          success: "#16A34A",
          error: "#DC2626",
          info: "#2563EB",
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "SFMono-Regular", "monospace"],
      },
      animation: {
        "bounce-slow": "bounce 2.6s infinite",
        "bounce-slower": "bounce 3.8s infinite",
      },
      keyframes: {
        bounce: {
          "0%, 100%": { transform: "translateY(-18%)" },
          "50%": { transform: "translateY(12%)" },
        },
      },
      borderRadius: {
        xl: "1rem",
        "2xl": "1.25rem",
      },
    },
  },
  plugins: [],
};

export default config;
