import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    screens: {
      sm: "640px",
      md: "768px",
      lg: "1024px",
      xl: "1280px",
      "2xl": "1440px",
    },
    extend: {
      colors: {
        cream: {
          50: "var(--noel-color-bg-surface)",
          100: "var(--noel-color-bg-canvas)",
          200: "var(--noel-color-bg-subtle)",
        },
        stage: "var(--noel-color-bg-stage)",
        midnight: "var(--noel-color-bg-midnight)",
        burgundy: {
          600: "var(--noel-color-brand-primary)",
          700: "var(--noel-color-brand-primary-hover)",
          800: "var(--noel-color-brand-primary-active)",
        },
        forest: {
          700: "var(--noel-color-brand-secondary)",
          800: "var(--noel-color-brand-secondary-hover)",
        },
        gold: {
          100: "var(--noel-color-accent-gold-soft)",
          400: "var(--noel-color-accent-gold)",
        },
        brown: {
          300: "var(--noel-color-border-default)",
          600: "var(--noel-color-text-secondary)",
          900: "var(--noel-color-text-primary)",
        },
        semantic: {
          success: "var(--noel-color-success)",
          "success-bg": "var(--noel-color-success-bg)",
          warning: "var(--noel-color-warning)",
          "warning-bg": "var(--noel-color-warning-bg)",
          error: "var(--noel-color-error)",
          "error-bg": "var(--noel-color-error-bg)",
          info: "var(--noel-color-info)",
          "info-bg": "var(--noel-color-info-bg)",
        },
      },
      fontFamily: {
        display: "var(--noel-font-display)",
        sans: "var(--noel-font-sans)",
        script: "var(--noel-font-script)",
        mono: "var(--noel-font-mono)",
      },
      borderRadius: {
        xs: "var(--noel-radius-xs)",
        sm: "var(--noel-radius-sm)",
        md: "var(--noel-radius-md)",
        lg: "var(--noel-radius-lg)",
        xl: "var(--noel-radius-xl)",
        pill: "var(--noel-radius-pill)",
      },
      boxShadow: {
        "noel-sm": "var(--noel-shadow-sm)",
        "noel-md": "var(--noel-shadow-md)",
        "noel-lg": "var(--noel-shadow-lg)",
        polaroid: "var(--noel-shadow-polaroid)",
      },
    },
  },
  plugins: [],
} satisfies Config;
