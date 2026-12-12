import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        duo: {
          green: "rgb(var(--color-owl) / <alpha-value>)",
          greenShadow: "rgb(var(--color-tree-frog) / <alpha-value>)",
          greenTint: "rgb(var(--color-sea-sponge) / <alpha-value>)",
          blue: "rgb(var(--color-macaw) / <alpha-value>)",
          blueShadow: "rgb(var(--color-whale) / <alpha-value>)",
          blueTint: "rgb(var(--color-iguana) / <alpha-value>)",
          blueBorder: "rgb(var(--color-sky-border) / <alpha-value>)",
          red: "rgb(var(--color-cardinal) / <alpha-value>)",
          redShadow: "rgb(var(--color-fire-ant) / <alpha-value>)",
          redTint: "rgb(var(--color-walking-fish) / <alpha-value>)",
          yellow: "rgb(var(--color-bee) / <alpha-value>)",
          orange: "rgb(var(--color-fox) / <alpha-value>)",
          purple: "rgb(var(--color-beetle) / <alpha-value>)",
          teal: "rgb(var(--color-unit-teal) / <alpha-value>)",
          surface: "rgb(var(--color-snow) / <alpha-value>)",
          surfaceAlt: "rgb(var(--color-polar) / <alpha-value>)",
          border: "rgb(var(--color-swan) / <alpha-value>)",
          muted: "rgb(var(--color-wolf) / <alpha-value>)",
          text: "rgb(var(--color-black-text) / <alpha-value>)",
        },
      },
      borderRadius: {
        duoCard: "16px",
        duoModal: "24px",
      },
      boxShadow: {
        duoGreen: "0 4px 0 0 rgb(var(--color-tree-frog))",
        duoBlue: "0 4px 0 0 rgb(var(--color-whale))",
        duoRed: "0 4px 0 0 rgb(var(--color-fire-ant))",
        duoSurface: "0 4px 0 0 rgb(var(--color-swan))",
      },
      fontFamily: {
        sans: ["var(--font-nunito)", "system-ui", "-apple-system", "sans-serif"],
        display: ["var(--font-fredoka)", "var(--font-nunito)", "sans-serif"],
      },
    },
  },
};

export default config;
