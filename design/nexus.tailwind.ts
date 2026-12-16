/**
 * NEXUS — Tailwind preset (v3-compatible).
 * Reads the CSS variables from tokens.css, so import tokens.css globally first.
 *
 *   // tailwind.config.ts
 *   import nexus from "./nexus.tailwind";
 *   export default { presets: [nexus], content: ["./src/**\/*.{ts,tsx}"] };
 *
 * Tailwind v4: put tokens.css in your global stylesheet and map the same
 * variables inside an `@theme { ... }` block instead of using this preset.
 */
import type { Config } from "tailwindcss";

const nexus: Partial<Config> = {
  theme: {
    extend: {
      colors: {
        canvas: "var(--bg-canvas)",
        scene: "var(--bg-scene)",
        surface: "var(--bg-surface)",
        elevated: "var(--bg-elevated)",
        panel: "var(--bg-panel)",
        line: {
          subtle: "var(--border-subtle)",
          DEFAULT: "var(--border-default)",
          strong: "var(--border-strong)",
        },
        ink: {
          DEFAULT: "var(--text-primary)",
          secondary: "var(--text-secondary)",
          muted: "var(--text-muted)",
          inverse: "var(--text-on-light)",
        },
        indigo: "var(--accent-primary)",
        violet: "var(--accent-secondary)",
        signal: "var(--accent-signal)",
        status: {
          explored: "var(--status-explored)",
          partial: "var(--status-partial)",
          restricted: "var(--status-restricted)",
          uncharted: "var(--status-uncharted)",
          signal: "var(--status-new-signal)",
        },
        galaxy: {
          aetherion: "var(--nx-aetherion)",
          veloris: "var(--nx-veloris)",
          umbra: "var(--nx-umbra)",
          unknown: "var(--nx-unknown)",
        },
      },
      fontFamily: {
        display: ["var(--font-display)"],
        sans: ["var(--font-sans)"],
        mono: ["var(--font-mono)"],
      },
      fontSize: {
        "display-xl": ["112px", { lineHeight: "104px", letterSpacing: "-0.04em", fontWeight: "300" }],
        "display-l": ["80px", { lineHeight: "80px", letterSpacing: "-0.03em", fontWeight: "300" }],
        h1: ["56px", { lineHeight: "60px", letterSpacing: "-0.02em" }],
        h2: ["40px", { lineHeight: "46px", letterSpacing: "-0.015em" }],
        h3: ["28px", { lineHeight: "34px", letterSpacing: "-0.01em", fontWeight: "500" }],
        h4: ["20px", { lineHeight: "26px", letterSpacing: "-0.005em", fontWeight: "500" }],
        "card-title": ["18px", { lineHeight: "24px", fontWeight: "500" }],
        "body-l": ["18px", { lineHeight: "30px" }],
        "body-m": ["15px", { lineHeight: "24px" }],
        "body-s": ["13px", { lineHeight: "20px" }],
        "label-m": ["14px", { lineHeight: "20px", fontWeight: "500" }],
        "label-s": ["12px", { lineHeight: "16px", fontWeight: "500" }],
        overline: ["11px", { lineHeight: "16px", letterSpacing: "0.12em", fontWeight: "500" }],
        "data-l": ["24px", { lineHeight: "28px", letterSpacing: "-0.02em" }],
        "data-m": ["14px", { lineHeight: "20px" }],
        "data-s": ["11px", { lineHeight: "16px", letterSpacing: "0.02em" }],
      },
      borderRadius: {
        xs: "var(--radius-xs)",
        sm: "var(--radius-sm)",
        md: "var(--radius-md)",
        lg: "var(--radius-lg)",
        xl: "var(--radius-xl)",
        "2xl": "var(--radius-2xl)",
      },
      boxShadow: {
        1: "var(--shadow-1)",
        2: "var(--shadow-2)",
        overlay: "var(--shadow-overlay)",
        glass: "var(--glass-shadow)",
        "glow-signal": "var(--glow-signal)",
        "glow-indigo": "var(--glow-indigo)",
        "glow-light": "var(--glow-light-button)",
        focus: "var(--focus-ring)",
      },
      backgroundImage: {
        "grad-signal": "var(--grad-signal)",
        "grad-headline": "var(--grad-headline)",
        "scrim-bottom": "var(--grad-scrim-bottom)",
        "scrim-left": "var(--grad-scrim-left)",
        glass: "var(--glass-fill)",
        "glass-strong": "var(--glass-fill-strong)",
      },
      backdropBlur: { glass: "var(--glass-blur)" },
      maxWidth: { container: "var(--container)" },
      transitionTimingFunction: {
        out: "var(--ease-out)",
        "in-out": "var(--ease-in-out)",
        standard: "var(--ease-standard)",
      },
      transitionDuration: {
        fast: "150ms",
        base: "250ms",
        slow: "450ms",
        camera: "1400ms",
      },
    },
  },
};

export default nexus;
