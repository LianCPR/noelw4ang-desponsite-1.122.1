# Phase 04.7 — Accessibility Validation

- **WCAG 2.2 AA Alignment:** Warm Brown (`#2E1F16`) on Warm Cream (`#FAF5EC`) (>12:1), Cream Ivory on Burgundy (`#7A1F2B`) (>7.5:1) and Forest (`#1F4232`) (>9.5:1).
- **Semantic Landmarks & Headings:** `<header>`, `<nav>`, `<main id="main-content">`, `<footer>`, single `<h1>` per page, logical `<h2>`/`<h3>` hierarchy.
- **Keyboard & Focus:** Skip-to-content link, visible `:focus-visible` outlines, Modal `Tab` trap + focus restoration, `aria-expanded` on drawer trigger, `aria-current="page"` on active nav items.
- **Bilingual Screen Readers:** Dynamic `<html lang="en|vi">` synchronized on language switch.
