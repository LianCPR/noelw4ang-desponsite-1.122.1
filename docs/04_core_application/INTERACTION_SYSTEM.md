# Phase 04.5 — Shared Interaction System

- **Buttons (`Button.tsx`, `IconButton.tsx`):** Distinct hover, active (`scale-[0.98]`), focus-visible ring, disabled (`opacity-45`), and loading (`aria-busy`, spinner) states with `44px–48px` touch targets.
- **Modal & Mobile Drawer (`Modal.tsx`):** Full keyboard focus trap (`Tab` / `Shift+Tab`), `Esc` close, backdrop click close, and automatic focus restoration to the triggering element on close.
- **Toast Notifications (`ToastRegion.tsx`):** Polite `aria-live` announcements with 4-second auto-dismiss and accessible close button.
- **Zero Fake Controls:** Every visible button, link, and card on Home and in navigation routes to an active view or modal.
