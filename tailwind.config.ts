import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: "#0F172A",
          accent: "var(--color-accent)",
          "accent-hover": "var(--color-accent-hover)",
          "accent-soft": "var(--color-accent-soft)",
        },
        surface: {
          base: "#F8FAFC",
          card: "#FFFFFF",
          muted: "#F1F5F9",
        },
      },
      borderRadius: {
        bento: "1.5rem",
      },
    },
  },
  plugins: [],
};

export default config;
