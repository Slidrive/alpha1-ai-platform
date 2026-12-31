import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: { ink: "#070B10", silver: "#DDE3E8", steel: "#A9B4BD", sky: "#3CC4F5", lime: "#B2E010", pink: "#FF7ABB", amber: "#FFC24B" },
      fontFamily: { sans: ["Barlow", "system-ui", "sans-serif"], display: ["Saira", "Barlow", "sans-serif"] },
    },
  },
  plugins: [],
} satisfies Config;
