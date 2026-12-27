# Performance Strategy

## 1. Loading & Bundle Strategy

- **Route-Level Code Splitting:** Every page (`Home`, `Photobooth`, `Studio`, `Frames`, `Memories`, `Postcards`, `Export`) is `React.lazy()` loaded so initial landing on Home downloads only the shell + Home assets.
- **Asset Lazy Loading:** Frame artwork SVGs, stickers, and postcard templates load on demand when their theme/panel is opened.
- **Font Optimization:** Load variable `Archivo`, `Plus Jakarta Sans`, and `Dancing Script` (`wght@400..700`) with `font-display: swap` and Vietnamese subsetting, or self-host only the needed weights/subsets.

---

## 2. Runtime, Canvas & Memory Optimization

- **Bounded Image Decoding:** Downscale oversized uploaded photos (`> 4096px`) to a `2400px` working copy on import.
- **Thumbnail-First Galleries:** `MemoriesPage` renders lightweight `~400px` `thumbnailBlob`s via paginated IndexedDB cursors rather than loading full-res blobs into DOM `<img>` tags.
- **Object URL Hygiene:** Strictly revoke `URL.createObjectURL` instances on unmount via `useObjectUrl`.
- **Canvas Export Memory Safety (Mobile Safari):** Cap export long edge (`1920px` mobile / `2400px` desktop), use `OffscreenCanvas` in a Worker where supported, and immediately release `ImageBitmap`s and zero temporary canvases after `toBlob()`.

---

## 3. Animation & Rendering Performance

- **GPU-Only Properties:** Framer Motion and CSS transitions animate **only** `transform` and `opacity` (no `width`, `height`, `top`, `left`, or heavy `backdrop-filter` blur stacks on mobile).
- **Snowfall Guardrail:** Low particle count (`12–18`), strictly `pointer-events: none`, paused when tab is hidden, and **disabled** under `prefers-reduced-motion: reduce`.
- **Selector Granularity:** Zustand components subscribe to minimal primitive/slice selectors so dragging a sticker never re-renders the tool rail or header.
