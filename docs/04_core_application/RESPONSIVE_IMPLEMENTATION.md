# Phase 04.4 — Responsive Implementation

- **Desktop (`1024px`, `1280px`, `1440px`):** Full horizontal header, 12-column hero split, 2+3 asymmetric entry layout, 3-column frame gallery preview, split Memories & Postcard sections, 3-column footer.
- **Tablet (`768px`):** Bottom navigation bar (`< 1024px`), 2-column frame preview grid, comfortable `24px` container gutters.
- **Mobile (`375px`, `390px`, `430px`):** Single-column stacked hero, `48px`+ touch targets, fixed bottom nav with `env(safe-area-inset-bottom)`, slide-up `Modal` drawer for secondary links, `overflow-x-clip` preventing horizontal scroll.
- **Verification:** Automated Playwright test verifies zero horizontal overflow across all 7 representative widths (`375, 390, 430, 768, 1024, 1280, 1440`).
