import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        "lj-bg": "#0A0518",
        "lj-bg-2": "#1A1233",
        "lj-purple": "#7C3AED",
        "lj-purple-light": "#A78BFA",
        "lj-purple-dim": "#3C2D5F",
        "lj-gold": "#FCD34D",
        "lj-gold-deep": "#F59E0B",
        "lj-pink": "#EC4899",
        "lj-cyan": "#06B6D4",
      },
      fontFamily: {
        serif: ['"Noto Serif SC"', '"Noto Serif CJK SC"', 'serif'],
        sans: ['"Noto Sans SC"', '"PingFang SC"', '"Microsoft YaHei"', 'sans-serif'],
      },
      animation: {
        "ripple": "ripple 3s ease-out infinite",
        "fade-in": "fade-in 0.6s ease-out",
        "fade-up": "fade-up 0.8s ease-out",
      },
      keyframes: {
        ripple: {
          "0%": { transform: "scale(0.8)", opacity: "0.6" },
          "100%": { transform: "scale(1.4)", opacity: "0" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
