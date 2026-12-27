# Accessibility Engineering (WCAG 2.2 AA)

## 1. Semantic & Bilingual Document Structure

- **Dynamic `<html lang>`:** Synchronize `document.documentElement.lang` (`"en"` or `"vi"`) whenever `i18next` language changes so screen readers switch pronunciation profiles automatically.
- **Landmarks & Headings:** Every route renders `<header>`, `<nav>`, `<main id="main-content">`, and a single logical `<h1>` (receiving focus or landmark orientation on route transition).
- **Skip Link:** First focusable element on every page is a localized *"Skip to main content"* / *"Bỏ qua đến nội dung chính"* link.

---

## 2. Keyboard, Focus & Canvas Controls

- **Focus Management:** Modals and mobile bottom sheets trap keyboard focus, close on `Esc`, and restore focus to the invoking button.
- **Visible Focus Rings:** Global `:focus-visible` style (`2px` solid `#7A1F2B` or `#FFFDF9` on dark stages, `2px` offset)—never suppressed.
- **Accessible Creative Studio Controls:** Selecting any sticker, text layer, or photo slot reveals keyboard-operable controls (Move Up/Down/Left/Right, Scale `+/-`, Rotate, Delete) alongside pointer/touch drag.

---

## 3. Live Announcements, Motion & Non-Audio Alternatives

- **`aria-live` Regions:**
  - `aria-live="assertive"` for Photobooth countdown ticks (`3`, `2`, `1`) and critical camera/storage errors.
  - `aria-live="polite"` for capture confirmations (*"Photo 2 of 4 captured"*), language switches, and export/save toasts.
- **Reduced Motion:** `MotionConfig reducedMotion="user"` wraps the app; snowfall is disabled, camera flash becomes a subtle border indicator, and drawers fade cleanly.
- **Non-Audio Alternatives (`OPEN-05`):** All countdowns, shutter events, and confirmations are 100% visual and screen-reader accessible; optional audio cues (`P1`) are muted by default and never required.
