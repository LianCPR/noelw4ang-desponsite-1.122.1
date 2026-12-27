> **OBSOLETE: this describes the project before Phase 05 was finished.** See `docs/08_release/`.

# Design System Understanding

## 1. Design Direction

The design system is a **Cozy Christmas creative studio** with four influences:

- Cozy Christmas: warm surfaces, soft light, tactile paper.
- Vintage Film: analog framing, grain, film-strip nostalgia.
- Modern Digital: clear hierarchy, generous targets, responsive ergonomics.
- Playful Creative Elements: restrained festive details, countdowns, stamps, micro-interactions.

Core tenets from Phase 01:

1. Photos are the hero.
2. One unified world with seven connected rooms.
3. Tactile restraint over seasonal clutter.
4. Equal craft on mobile and desktop.
5. Bilingual and accessible by construction.

## 2. Visual Identity

- Warm Cream canvas, Warm Ivory paper surfaces, Soft Linen secondary surfaces.
- Burgundy Red primary accent, Forest Green secondary anchor, Champagne Gold highlight, Warm Brown ink.
- Warm-tinted shadows instead of pure black.
- Subtle paper grain, restrained film grain, Polaroid-style cards, fine-line botanical/seasonal accents.
- Snow only on Home hero and export celebration; low particle count, pointer-events none, disabled for reduced motion; never over the camera or editing canvas.
- Six frame themes:
  - Classic Christmas
  - Vintage Film
  - Snowy Dream
  - Cozy Winter
  - Pink Christmas
  - Midnight Christmas

## 3. Color System Implemented

`src/styles/tokens.css` implements the documented palette:

| Role | Token | Value |
| :--- | :--- | :--- |
| Canvas | `--noel-color-bg-canvas` | `#faf5ec` |
| Paper surface | `--noel-color-bg-surface` | `#fffdf9` |
| Subtle surface | `--noel-color-bg-subtle` | `#f2e9da` |
| Photobooth stage | `--noel-color-bg-stage` | `#18120e` |
| Midnight | `--noel-color-bg-midnight` | `#163024` |
| Primary | `--noel-color-brand-primary` | `#7a1f2b` |
| Primary hover | `--noel-color-brand-primary-hover` | `#5e1520` |
| Primary active | `--noel-color-brand-primary-active` | `#4a1019` |
| Secondary | `--noel-color-brand-secondary` | `#1f4232` |
| Secondary hover | `--noel-color-brand-secondary-hover` | `#163024` |
| Gold | `--noel-color-accent-gold` | `#c9a461` |
| Gold soft | `--noel-color-accent-gold-soft` | `#f5ecd9` |
| Primary text | `--noel-color-text-primary` | `#2e1f16` |
| Secondary text | `--noel-color-text-secondary` | `#6b5446` |
| Muted text | `--noel-color-text-muted` | `#8c7768` |
| Inverse text | `--noel-color-text-inverse` | `#fffdf9` |
| Subtle border | `--noel-color-border-subtle` | `#e6dbc9` |
| Default border | `--noel-color-border-default` | `#d8cbb8` |
| Strong border | `--noel-color-border-strong` | `#b8a38c` |
| Success / bg | `--noel-color-success` / `-bg` | `#235c3f` / `#e6f2eb` |
| Warning / bg | `--noel-color-warning` / `-bg` | `#9e6614` / `#fbf2e1` |
| Error / bg | `--noel-color-error` / `-bg` | `#a62633` / `#fceaed` |
| Info / bg | `--noel-color-info` / `-bg` | `#2e5266` / `#e8f0f4` |

Documented contrast targets: WCAG 2.2 AA. Warm Brown on Warm Cream is documented above 12:1; Cream on Burgundy and Forest are documented above 7.5:1 and 9.5:1. The project does not currently contain an automated contrast or axe test.

## 4. Typography

Implemented via `index.html` (Google Fonts) and `tokens.css`:

| Role | Font | Fallback |
| :--- | :--- | :--- |
| Display | Archivo | system UI sans-serif |
| Body/UI | Plus Jakarta Sans | system UI sans-serif |
| Script | Dancing Script | Georgia, cursive |
| Mono / labels | Archivo | system UI sans-serif |

`Typography` implements the scale:

- `display`: 2.25rem mobile / 3.5rem desktop, line-height 1.12
- `h1`: 1.875rem / 2.5rem, line-height 1.18
- `h2`: 1.5rem / 1.875rem, line-height 1.25
- `h3`: 1.25rem / 1.375rem, line-height 1.3
- `bodyLg`: 1.0625rem / 1.125rem, line-height 1.6
- `body`: 1rem, line-height 1.6
- `caption`: 0.8125rem, line-height 1.45
- `micro`: 0.75rem, semibold uppercase, tracking 0.06em

The chosen fonts are intended to support Vietnamese diacritics. No automated font coverage test exists. `PhotoStripRenderer` waits for `document.fonts.ready` before drawing text.

## 5. Tokens

`tokens.css` includes:

- Spacing: 4px base grid from `--noel-space-1` (4px) through `--noel-space-24` (96px).
- Radii: none (0), xs (4px), sm (8px), md (12px), lg (16px), xl (24px), pill (9999px).
- Shadows: sm, md, lg, polaroid, warm brown tint.
- Opacity: disabled 0.45, overlay 0.6.
- Z-index: base 0, decor 10, sticky 100, drawer 200, modal 300, toast 400.
- Motion: ease `cubic-bezier(0.22, 1, 0.36, 1)`, fast 150ms, normal 250ms, slow 400ms.

Tailwind maps colors, fonts, radii, shadows, and breakpoints. Some Home components use raw hex values such as `#E6DBC9` and theme-specific colors instead of only semantic tokens.

## 6. Responsive System

Documented breakpoints:

| Tier | Range | Navigation |
| :--- | :--- | :--- |
| Mobile | `< 768px` | Top bar + fixed bottom nav |
| Tablet | `768px–1023px` | Top bar + bottom nav / drawer |
| Desktop | `≥ 1024px` | Full horizontal top nav |

Tailwind screens: `sm` 640, `md` 768, `lg` 1024, `xl` 1280, `2xl` 1440.

Implemented:

- `AppShell` switches desktop nav at `lg` (1024px) and shows mobile/tablet bottom nav below `lg`.
- Bottom nav respects `env(safe-area-inset-bottom)`.
- Home uses responsive grids and `overflow-x-clip`.
- Container max width 1200px, 1320px at `xl`.
- Touch targets: Button minimum 44px/48px; IconButton 44px; mobile nav min 56px.
- **Gap:** LanguageSwitcher buttons use `min-h-[32px]`, below the documented 44px minimum touch target.
- **Gap:** No mobile editing bottom sheets exist yet because Studio/Postcards are not implemented.
- **Gap:** No `StageLayout` or dedicated full-bleed camera layout exists.

## 7. Component Inventory

### Implemented UI primitives

| Component | Key behavior |
| :--- | :--- |
| `Button` | primary, secondary, tertiary, destructive; md/lg; loading spinner + `aria-busy`; 44px/48px min height |
| `IconButton` | ghost/surface/primary; required `label` sets `aria-label` and `title`; 44px square |
| `Container` | responsive max-width wrapper |
| `Card` | paper surface; optional hover lift |
| `Surface` | canvas/paper/subtle/stage/midnight tone wrapper |
| `Typography` | semantic text variants |
| `LoadingIndicator` | status role, spinner, label |
| `Skeleton` | pulse placeholder |
| `EmptyState` | icon, title, description, optional action |
| `ErrorState` | alert role, icon, title, description, optional action |
| `Modal` | dialog role, `aria-modal`, labelledby, Esc close, backdrop close, focus trap, focus restore, Framer Motion transition |

### Implemented shared components

- `ErrorBoundary`: route/app error fallback with bilingual copy and return-home button.
- `LanguageSwitcher`: EN/VI segmented buttons, `aria-pressed`, updates i18n, `<html lang>`, and preferences.
- `ToastRegion`: polite live region, 4-second auto-dismiss, close button.
- `MotionPrimitives`:
  - `PageTransition`: fade + 6px settle, reduced motion 100ms fade.
  - `SectionReveal`: in-view fade/translate, bypassed for reduced motion.
  - `GentleSnowfall`: 8 low-opacity particles, disabled for reduced motion.

### Missing documented components

- `BottomSheet`
- `ConfirmDialog`
- `ExportModal`
- `PhotoStripPreview`
- `FrameThumbnail`
- `PolaroidCard`
- `FilterPreview`
- `StickerItem`
- `PostcardPreview`
- Dedicated navigation components (currently inline in `AppShell`)
- Photobooth components: permission screen, camera stage, countdown overlay, capture controls, layout selector, strip progress, review screen, error/fallback views

## 8. Interaction and Motion

Implemented motion follows Phase 01:

- Page transition 250ms; reduced motion 100ms fade.
- Modal 260ms scale/slide; reduced motion fade.
- Hover lift on cards; button press scale 0.98.
- Snowfall disabled with reduced motion.
- `MotionConfig reducedMotion="user"` wraps the app.

Missing for Phase 05:

- Countdown numeral animation and live-region announcements.
- Capture flash overlay with reduced-motion alternative.
- Shutter/control states on the dark stage.
- Reduced-motion behavior for any future camera UI.

## 9. Accessibility Implemented and Missing

Implemented:

- Skip-to-content link.
- Semantic header, nav, main, footer landmarks.
- Single `h1` per implemented page.
- Visible `:focus-visible` outline.
- `aria-current="page"` via NavLink.
- `aria-expanded` on mobile More button.
- Modal focus trap, Esc close, focus restoration.
- Toast polite live region.
- Dynamic `<html lang="en|vi">`.
- Reduced motion support.
- Button `aria-busy`; IconButton accessible labels.

Missing or unverified:

- No axe-core automated audit.
- No route-change focus management to the page heading (scroll-to-top exists).
- No live-region countdown or capture announcements yet (strings exist, no UI).
- No camera stage keyboard controls or accessible alternatives.
- LanguageSwitcher touch target is 32px high.
- Modal trap handles first/last focusable but does not fully guard focus leaving to browser chrome.
- No screen-reader or real-device manual QA record.
- No Vietnamese visual clipping audit record.

## 10. Bilingual UI

- English is default. Vietnamese is a first-class language.
- `en` and `vi` have identical keys across five namespaces; key parity test passes.
- Existing translations cover common, navigation, errors (including camera), home, and photobooth.
- Brand name is `NOELW4ANG` in both languages (pending `AUDIT-01`).
- Language switch updates UI in place without reload and preserves current route/state.
- Layout resilience for Vietnamese is designed but not exhaustively tested.
- `photobooth.json` already contains permission, status, controls, layouts, progress, review, and accessibility copy for Phase 05.

## 11. Design System Readiness for Phase 05

Ready to reuse:

- Color, typography, spacing, radius, shadow, and motion tokens.
- `Button`, `IconButton`, `Card`, `Surface`, `Typography`, `LoadingIndicator`, `EmptyState`, `ErrorState`, `Modal`, `ToastRegion`, `ErrorBoundary`.
- Dark stage token `--noel-color-bg-stage` and `Surface tone="stage"`.
- Photobooth and error translations.
- Responsive app shell and mobile navigation.
- Reduced-motion patterns.

Needed for Phase 05:

- Stage layout or dark capture surface inside/alongside `AppShell`.
- Permission screen with privacy copy and fallback.
- Live camera preview with `autoPlay`, `playsInline`, `muted`, mirror handling, and readiness/error states.
- Countdown overlay with `aria-live`.
- Layout selector for 1/2/3/4/6.
- Camera switch control, mirror control, timer selector, off switch.
- Strip progress slot thumbnails with retake/remove actions.
- Capture flash and reduced-motion alternative.
- Review screen with strip preview, retake, restart, save, and handoff actions.
- Upload fallback call-to-action.
- Responsive mobile bottom dock and desktop side/center layout.
- Accessible labels and keyboard behavior for all new controls.
- Tests for the new UI and states.
