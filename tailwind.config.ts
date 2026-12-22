import type { Config } from "tailwindcss";
import plugin from "tailwindcss/plugin";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        base: "var(--bg-base)",
        primary: "var(--text-primary)",
        muted: "var(--text-muted)",
        dim: "var(--text-dim)",
        accent: {
          DEFAULT: "var(--accent-primary)",
          secondary: "var(--accent-secondary)",
        },
        border: {
          subtle: "var(--border-subtle)",
          medium: "var(--border-medium)",
        },
      },
      fontFamily: {
        display: ["var(--font-anton)", "Anton", "sans-serif"],
        mono: ["var(--font-jetbrains)", "JetBrains Mono", "monospace"],
        body: ["var(--font-archivo)", "Archivo", "sans-serif"],
      },
      letterSpacing: {
        data: "0.14em",
      },
    },
  },
  plugins: [
    // Short viewports (iPhone SE ~667px and below) — the slideshow slide
    // compacts its vertical rhythm so nothing clips or collides with the
    // bottom ticker. Defined as variants, not `screens` objects: object
    // screens make Tailwind drop every min-[…]/max-[…] variant (the
    // max-[380px]: classes were silently missing from the CSS).
    plugin(({ addVariant }) => {
      addVariant("h-sm", "@media (max-height: 700px)");
      addVariant("h-xs", "@media (max-height: 600px)");
    }),
  ],
};
export default config;
