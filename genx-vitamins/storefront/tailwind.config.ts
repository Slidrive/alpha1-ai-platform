import type { Config } from "tailwindcss";

export default {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#0E0E10",
        bone: "#FAFAF8",
        lime: "#C6FF3D",
        blood: "#FF4D1C",
        ash: "#2A2A2E",
        mist: "#E8E8E4",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["'Space Grotesk'", "Inter", "sans-serif"],
      },
      letterSpacing: {
        tightest: "-0.045em",
      },
      animation: {
        "reel-bottle": "reel-bottle 7s ease-in-out infinite",
        "reel-fade": "reel-fade 7s linear infinite",
        "reel-pulse": "reel-pulse 2.4s ease-in-out infinite",
        "reel-scan": "reel-scan 3.5s linear infinite",
        "reel-marquee": "reel-marquee 18s linear infinite",
        "spin-slow": "spin 12s linear infinite",
      },
      keyframes: {
        "reel-bottle": {
          "0%, 100%": { transform: "translateY(0) rotate(-2deg)" },
          "50%": { transform: "translateY(-18px) rotate(2deg)" },
        },
        "reel-fade": {
          "0%, 20%": { opacity: "0", transform: "translateY(12px)" },
          "28%, 45%": { opacity: "1", transform: "translateY(0)" },
          "53%, 100%": { opacity: "0", transform: "translateY(-12px)" },
        },
        "reel-pulse": {
          "0%, 100%": { transform: "scale(1)", opacity: "0.9" },
          "50%": { transform: "scale(1.08)", opacity: "1" },
        },
        "reel-scan": {
          "0%": { transform: "translateX(-120%)" },
          "100%": { transform: "translateX(120%)" },
        },
        "reel-marquee": {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
    },
  },
  plugins: [],
} satisfies Config;
