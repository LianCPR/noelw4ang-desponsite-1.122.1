# Phase 04.8 — Integration & E2E Test Report

- **Unit & Integration (`vitest run`):**
  - `src/test/i18n.test.ts` — 1:1 `en`/`vi` key parity across all namespaces.
  - `src/test/stores.test.ts` — Zustand stores (`sessionDraftStore` undo/redo, `photoboothStore`, `preferencesStore`, `uiStore`).
  - `src/test/database.test.ts` — IndexedDB initialization & in-memory fallback.
  - `src/test/app.test.tsx` — Home sections, 6 frame concepts, CTA navigation, active nav state, `en`/`vi` switching, Mobile `More` modal open + `Esc` close, 404 route, `Button`/`IconButton` accessibility.
- **E2E (`playwright test`):**
  - `e2e/smoke.spec.ts` across `chromium` and `mobile-chrome` (`Pixel 5`): Home load, language switch, CTA navigation, mobile `More` drawer navigation, and zero horizontal overflow across `375, 390, 430, 768, 1024, 1280, 1440`px.
