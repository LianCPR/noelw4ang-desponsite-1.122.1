# NOELW4ANG — Responsive Design Specification

## 1. Core Mandate

Mobile must receive the **exact same level of design craft and full functionality** as Desktop. NOELW4ANG never "shrinks" desktop layouts—each viewport tier uses purposeful, ergonomic arrangements tailored to how people hold and use that device.

---

## 2. Breakpoints & Layout Tiers

| Tier | Breakpoint Range | Grid | Navigation Pattern |
| :--- | :--- | :--- | :--- |
| **Mobile** | `< 768px` (base `360px`–`430px`) | 4 columns, `16px` margin | Compact top bar (`NOELW4ANG` + `EN\|VI`) + fixed **Bottom Nav Bar** |
| **Tablet** | `768px` – `1023px` | 8 columns, `24px` margin | Top bar + **Bottom Nav Bar** (or collapsible drawer) |
| **Desktop / Laptop** | `≥ 1024px` (`1280px` / `1440px` max `1320px`) | 12 columns, `32px` margin | Full horizontal **Top Navigation** |

---

## 3. Module-by-Module Responsive Adaptation

### 3.1 Home
- **Desktop:** Split hero (editorial copy left, layered strip/postcard collage right); 3-column featured grids.
- **Tablet:** Stacked hero with centered collage; 2-column grids.
- **Mobile:** Vertical hero with immediate CTAs above the fold; horizontal swipeable carousels for Featured Templates & Frames to minimize endless scrolling.

### 3.2 Photobooth
- **Desktop:** Centered 16:9 / 4:3 stage flanked by strip layout selector (left) and live strip progress slots (right).
- **Tablet:** Large centered preview with bottom strip progress bar and thumb-accessible shutter.
- **Mobile:** Full-width edge-to-edge camera preview (`min-height: 60vh`), floating top pill for layout & camera switch, and bottom dock with strip slots + `64px` centered shutter button in easy thumb reach.

### 3.3 Creative Studio & Postcard Studio
- **Desktop:** Left vertical tool rail (`72px` icons + expandable `280px` panel), center spacious canvas, top action bar.
- **Tablet:** Top action bar, large center canvas, collapsible bottom/side tool panel.
- **Mobile:** Top compact bar (`Back`, `Undo/Redo`, `Export`), full-width canvas (`55%–60%` height), and **Bottom Tool Tabs** that open a `35%–40%` slide-up **Editing Sheet** (keeping the canvas visible while picking frames, filters, stickers, or typing text).

### 3.4 Frames Gallery & Christmas Memories
- **Desktop:** 3–4 column gallery grid; centered `560px` detail modal.
- **Tablet:** 2–3 column grid; centered modal.
- **Mobile:** 2-column compact card grid (or 1-column scrapbook cards); full-height bottom sheet for frame/memory details.

---

## 4. Touch & Ergonomics Rules

- Minimum touch target: **`44px × 44px`** (`48px × 48px` for primary mobile actions, `64px` for shutter button).
- Zero horizontal page overflow (`overflow-x: hidden` never used to mask broken grids—grids must fit naturally).
- Safe-area padding (`env(safe-area-inset-bottom)`) respected on mobile bottom navigation and docks.
