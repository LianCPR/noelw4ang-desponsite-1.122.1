# NOELW4ANG — Design Tokens

## 1. Naming Convention

All tokens follow a semantic, predictable hierarchy:
`--noel-<category>-<role>-<variant>` (e.g., `--noel-color-bg-canvas`, `--noel-space-6`, `--noel-radius-card`).

---

## 2. Color Tokens

### Surfaces & Backgrounds
- `--noel-color-bg-canvas`: `#FAF5EC` *(Warm Cream)*
- `--noel-color-bg-surface`: `#FFFDF9` *(Warm Ivory)*
- `--noel-color-bg-subtle`: `#F2E9DA` *(Soft Linen)*
- `--noel-color-bg-stage`: `#18120E` *(Warm Espresso — Photobooth stage)*
- `--noel-color-bg-midnight`: `#163024` *(Forest Deep — Midnight accent surface)*

### Brand & Accents
- `--noel-color-brand-primary`: `#7A1F2B` *(Burgundy Red)*
- `--noel-color-brand-primary-hover`: `#5E1520`
- `--noel-color-brand-primary-active`: `#4A1019`
- `--noel-color-brand-secondary`: `#1F4232` *(Forest Green)*
- `--noel-color-brand-secondary-hover`: `#163024`
- `--noel-color-accent-gold`: `#C9A461` *(Champagne Gold)*
- `--noel-color-accent-gold-soft`: `#F5ECD9`

### Text & Borders
- `--noel-color-text-primary`: `#2E1F16` *(Warm Brown)*
- `--noel-color-text-secondary`: `#6B5446`
- `--noel-color-text-muted`: `#8C7768`
- `--noel-color-text-inverse`: `#FFFDF9`
- `--noel-color-border-subtle`: `#E6DBC9`
- `--noel-color-border-default`: `#D8CBB8` *(Warm Taupe)*
- `--noel-color-border-strong`: `#B8A38C`

### Semantic
- `--noel-color-success`: `#235C3F` / `--noel-color-success-bg`: `#E6F2EB`
- `--noel-color-warning`: `#9E6614` / `--noel-color-warning-bg`: `#FBF2E1`
- `--noel-color-error`: `#A62633` / `--noel-color-error-bg`: `#FCEAED`
- `--noel-color-info`: `#2E5266` / `--noel-color-info-bg`: `#E8F0F4`

---

## 3. Typography Tokens

- `--noel-font-display`: `"Archivo", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`
- `--noel-font-sans`: `"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`
- `--noel-font-script`: `"Dancing Script", Georgia, cursive`
- `--noel-font-mono`: `"Archivo", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`

*(Size, weight, line-height, and letter-spacing tokens map directly to the 9-step scale in [TYPOGRAPHY_SYSTEM.md](file:///h:/noelw4ang/docs/01_ui_ux_design/TYPOGRAPHY_SYSTEM.md).)*

---

## 4. Spacing Scale (`4px` Base Grid)

| Token | Value | Primary Usage |
| :--- | :--- | :--- |
| `--noel-space-1` | `4px` | Tight icon gaps, badge padding |
| `--noel-space-2` | `8px` | Inline element spacing, small control gaps |
| `--noel-space-3` | `12px` | Compact button/chip padding |
| `--noel-space-4` | `16px` | Standard card internal padding (mobile), form gaps |
| `--noel-space-5` | `20px` | Toolbar spacing |
| `--noel-space-6` | `24px` | Card padding (desktop), grid gutters |
| `--noel-space-8` | `32px` | Module subsection gaps |
| `--noel-space-12` | `48px` | Section padding (mobile) |
| `--noel-space-16` | `64px` | Section padding (tablet) |
| `--noel-space-24` | `96px` | Hero & major section breathing room (desktop) |

---

## 5. Border Radius & Borders

### Border Radius
- `--noel-radius-none`: `0px` *(raw photo print edges where needed)*
- `--noel-radius-xs`: `4px` *(inner photo slots, film frames)*
- `--noel-radius-sm`: `8px` *(inputs, small chips, tooltips)*
- `--noel-radius-md`: `12px` *(buttons, compact cards, thumbnails)*
- `--noel-radius-lg`: `16px` *(feature cards, drawers, preview panels)*
- `--noel-radius-xl`: `24px` *(hero containers, modals)*
- `--noel-radius-pill`: `9999px` *(pills, language switcher, shutter ring)*

### Borders
- `--noel-border-thin`: `1px solid var(--noel-color-border-default)`
- `--noel-border-subtle`: `1px solid var(--noel-color-border-subtle)`
- `--noel-border-gold`: `1px solid var(--noel-color-accent-gold)`
- `--noel-border-focus`: `2px solid var(--noel-color-brand-primary)`

---

## 6. Shadows (Warm-Tinted)

- `--noel-shadow-sm`: `0 1px 3px rgba(46, 31, 22, 0.08)`
- `--noel-shadow-md`: `0 6px 16px rgba(46, 31, 22, 0.10)`
- `--noel-shadow-lg`: `0 14px 32px rgba(46, 31, 22, 0.14)`
- `--noel-shadow-polaroid`: `0 8px 20px rgba(46, 31, 22, 0.12), 0 1px 4px rgba(46, 31, 22, 0.06)`

---

## 7. Opacity, Z-Index & Transitions

### Opacity
- `--noel-opacity-disabled`: `0.45`
- `--noel-opacity-overlay`: `0.60` *(modal backdrop `#18120E`)*
- `--noel-opacity-texture`: `0.03` *(paper grain)*

### Z-Index Layers
- `--noel-z-base`: `0`
- `--noel-z-decor`: `10` *(snowfall / peripheral accents, `pointer-events: none`)*
- `--noel-z-sticky`: `100` *(header, mobile bottom bar)*
- `--noel-z-drawer`: `200` *(mobile editing sheets, nav drawer)*
- `--noel-z-modal`: `300` *(dialogs, export modal, lightbox)*
- `--noel-z-toast`: `400` *(toast notifications)*

### Transitions
- `--noel-ease-standard`: `cubic-bezier(0.22, 1, 0.36, 1)`
- `--noel-duration-fast`: `150ms` *(hover, focus, button press)*
- `--noel-duration-normal`: `250ms` *(tabs, cards, panels)*
- `--noel-duration-slow`: `400ms` *(modals, page transitions)*

---

## 8. Breakpoints & Container Widths

| Token | Value | Target Viewport | Container Max Width |
| :--- | :--- | :--- | :--- |
| `--noel-bp-sm` | `640px` | Large Mobile (landscape) | `100%` (`16px` side padding) |
| `--noel-bp-md` | `768px` | Tablet (portrait) | `720px` |
| `--noel-bp-lg` | `1024px` | Tablet (landscape) / Small Laptop | `960px` |
| `--noel-bp-xl` | `1280px` | Desktop | `1200px` |
| `--noel-bp-2xl` | `1440px` | Wide Desktop | `1320px` |
