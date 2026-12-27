# Design System Implementation

- **`src/styles/tokens.css`:** Implements all `--noel-*` CSS custom properties from Phase 01 (`Warm Cream #FAF5EC`, `Warm Ivory #FFFDF9`, `Soft Linen #F2E9DA`, `Burgundy Red #7A1F2B`, `Forest Green #1F4232`, `Champagne Gold #C9A461`, `Warm Brown #2E1F16`, semantic colors, typography, spacing, radii, shadows, z-index, and motion tokens).
- **`tailwind.config.ts`:** Maps semantic Tailwind classes (`bg-cream-100`, `text-brown-900`, `bg-burgundy-600`, `bg-forest-700`, `font-display`, `font-sans`, `font-script`, `font-mono`) directly to CSS variables.
- **`index.html`:** Loads variable Google Fonts (`Archivo`, `Plus Jakarta Sans`, `Dancing Script`) with full Vietnamese diacritic support.
- **`src/styles/globals.css`:** Configures base Warm Cream canvas, focus-visible rings, `.noel-skip-link`, and `.noel-paper-surface`.
