import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        charcoal: "#24262B",
        "charcoal-2": "#303339",
        orange: {
          DEFAULT: "#E8591C",
          dark: "#B84512",
          soft: "#FBE7D9",
        },
        clay: {
          DEFAULT: "#C9C3B6",
          light: "#DFDACD",
        },
        paper: "#F7F4EE",
        ink: "#201F1D",
        muted: "#6B6558",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "sans-serif"],
        display: ["var(--font-sora)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(24px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.7s ease-out forwards",
      },
    },
  },
  plugins: [],
};

export default config;
