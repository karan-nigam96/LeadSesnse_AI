import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#14B8A6",
          50: "#EFFCFA",
          100: "#D8F6F1",
          400: "#3FCBB9",
          500: "#14B8A6",
          600: "#0E9488",
          700: "#0B766D",
        },
        secondary: {
          DEFAULT: "#FF7A45",
          50: "#FFF2EC",
          100: "#FFE0CE",
          500: "#FF7A45",
          600: "#E8622C",
        },
        canvas: "#FAFAFA",
        ink: {
          DEFAULT: "#0F172A",
          800: "#16213A",
          700: "#1E293B",
          500: "#475569",
          300: "#94A3B8",
          100: "#E2E8F0",
        },
      },
      fontFamily: {
        display: ["var(--font-sora)", "sans-serif"],
        body: ["var(--font-inter)", "sans-serif"],
        mono: ["var(--font-plex-mono)", "monospace"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(15, 23, 42, 0.04), 0 8px 24px -12px rgba(15, 23, 42, 0.12)",
      },
      keyframes: {
        flow: {
          "0%": { transform: "translateX(0)", opacity: "0" },
          "10%": { opacity: "1" },
          "90%": { opacity: "1" },
          "100%": { transform: "translateX(220px)", opacity: "0" },
        },
        pulseRing: {
          "0%": { transform: "scale(0.9)", opacity: "0.6" },
          "100%": { transform: "scale(1.6)", opacity: "0" },
        },
      },
      animation: {
        flow: "flow 2.4s ease-in-out infinite",
        pulseRing: "pulseRing 2s ease-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
