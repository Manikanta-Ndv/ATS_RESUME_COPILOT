import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0E1416",
        panel: "#161D20",
        panel2: "#1C252A",
        line: "#2A353B",
        mint: "#3ED9A4",
        amber: "#F0A83E",
        rose: "#E8677A",
        ice: "#E7EDEE",
        fog: "#8CA0A6",
        signal: "#5B9DF0",
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      keyframes: {
        scan: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(220%)" },
        },
      },
      animation: {
        scan: "scan 2.4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
