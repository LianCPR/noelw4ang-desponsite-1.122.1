# NOELW4ANG — Accessibility Specification (WCAG 2.2 AA)

## 1. Accessibility Standard

**NOELW4ANG** targets **WCAG 2.2 Level AA** across all seven modules, both **English (`en`)** and **Vietnamese (`vi`)**, and all device types.

---

## 2. Core Accessibility Requirements

### 2.1 Color Contrast
- Normal text (`< 18px` bold / `< 24px` regular): **≥ 4.5:1** contrast ratio.
- Large text & UI components / icons / focus indicators: **≥ 3.0:1** contrast ratio.
- Verified pairings:
  - `#2E1F16` (Warm Brown) on `#FAF5EC` (Warm Cream): **> 12:1**
  - `#6B5446` (Muted Brown) on `#FAF5EC`: **> 5.7:1**
  - `#FFFDF9` on `#7A1F2B` (Burgundy) and `#1F4232` (Forest): **> 7.5:1**
- **Never rely on color alone:** Active tabs, selected frames, semantic errors, and success states always pair color with an icon, checkmark, border weight, or text label.

### 2.2 Keyboard Navigation & Focus States
- Every interactive control (buttons, nav links, `EN|VI` switcher, frame cards, stickers, sliders, modal close buttons) must be reachable and operable via keyboard (`Tab`, `Shift+Tab`, `Enter`, `Space`, `Arrow` keys).
- Provide a **Skip to Main Content** link (`en` / `vi`) as the first focusable element on every page.
- **Visible Focus Indicator:** `2px` solid `#7A1F2B` (or `#FFFDF9` on dark stages) with `2px` offset—never `outline: none` without a replacement.
- Modals and mobile drawers must trap focus while open and return focus to the trigger element on close (`Esc`).
- **Canvas Accessibility:** Sticker placement and photo pan/zoom in Creative Studio must provide accessible button/arrow/slider controls in addition to pointer/touch drag.

### 2.3 Screen Reader & Bilingual Semantics
- Set `<html lang="en">` or `<html lang="vi">` dynamically to match the active language so screen readers pronounce English and Vietnamese accurately.
- All icon-only buttons (Flip Camera, Undo, Redo, Close, Delete) require descriptive `aria-label` values in **both** `en` and `vi`.
- **Live Regions (`aria-live`):**
  - Photobooth countdown numbers, capture confirmations (*"Photo 2 of 4 captured"*), language switch confirmation, and export/save toasts use polite or assertive live announcements as appropriate.

### 2.4 Touch Target Sizing & Motion
- Minimum touch target: **`44px × 44px`** (`48px` for primary mobile actions) with ≥ `8px` spacing between adjacent controls.
- Full support for `prefers-reduced-motion: reduce` (disables snowfall, reduces transitions to simple fades, replaces camera flash with subtle border indicator).

### 2.5 Clear Error Messaging
- Camera permission denials, unsupported file types, and local storage warnings must state **what happened** and **how to recover** in plain, reassuring `en` and `vi` copy, associated programmatically with the relevant control.
