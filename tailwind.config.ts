import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        kolbak: {
          yellow: "#E2F100",
          yellowHover: "#D4E200",
          black: "#09090B",
          darkGray: "#121214",
          cardDark: "#18181B",
          borderDark: "#27272A",
          mutedText: "#A1A1AA"
        }
      },
    },
  },
  plugins: [],
};

export default config;
