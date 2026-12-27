# Phase 04.2 — Navigation Implementation

- **Desktop Navigation (`≥ 1024px`):** Horizontal top bar in `AppShell.tsx` with `NOELW4ANG` brand link (`/`), 6 module links (`/photobooth`, `/studio`, `/frames`, `/postcards`, `/memories`, `/export`), and `LanguageSwitcher`.
- **Mobile & Tablet Navigation (`< 1024px`):** Fixed bottom navigation bar (`Home`, `Photobooth`, `Studio`, `Frames`, `More`) with active top indicator bar, safe-area inset padding, and an accessible `More` modal drawer linking to `Memories`, `Postcards`, and `Export & Share`.
- **Footer Navigation:** 3-column footer with brand identity, `LanguageSwitcher`, all 7 module links, and local-first privacy note.
- **Accessibility:** Semantic `<nav aria-label>`, automatic `aria-current="page"` via React Router `NavLink`, `aria-expanded` on drawer trigger, and skip-to-content link.
