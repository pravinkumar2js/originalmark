import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      colors: {
        void: "#07090E",
        deep: "#0C0F18",
        surface: "#111520",
        panel: "#161B28",
        border: "#1E2535",
        muted: "#28304A",
        steel: "#3D4A6A",
        fog: "#7A8BA8",
        slate: "#9DAEC8",
        light: "#C5D0E0",
        snow: "#EBF0F8",
        seal: {
          DEFAULT: "#00D68F",
          dim: "#00D68F1A",
          mid: "#00D68F40",
          bright: "#00FFB0",
        },
        warn: {
          DEFAULT: "#F0A500",
          dim: "#F0A5001A",
          mid: "#F0A50040",
        },
        danger: {
          DEFAULT: "#FF3B5C",
          dim: "#FF3B5C1A",
          mid: "#FF3B5C40",
        },
      },
      backgroundImage: {
        "grid-void":
          "linear-gradient(#1E25351A 1px, transparent 1px), linear-gradient(90deg, #1E25351A 1px, transparent 1px)",
        "radial-seal":
          "radial-gradient(ellipse at 50% 0%, #00D68F0D 0%, transparent 60%)",
      },
      backgroundSize: {
        grid: "48px 48px",
      },
      animation: {
        "pulse-seal": "pulse-seal 2s ease-in-out infinite",
        "fade-up": "fade-up 0.4s ease forwards",
        "scan-line": "scan-line 2s linear infinite",
      },
      keyframes: {
        "pulse-seal": {
          "0%, 100%": { boxShadow: "0 0 16px #00D68F30" },
          "50%": { boxShadow: "0 0 40px #00D68F60, 0 0 80px #00D68F20" },
        },
        "fade-up": {
          from: { opacity: "0", transform: "translateY(12px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "scan-line": {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100vh)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
