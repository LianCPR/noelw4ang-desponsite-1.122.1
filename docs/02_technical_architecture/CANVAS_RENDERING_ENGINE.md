# Canvas Rendering Engine

## 1. Unified Coordinate System

To guarantee **100% visual parity** between the interactive CSS/DOM or Canvas preview in Studio and the exported PNG/JPEG file:
- Every composition uses a **normalized virtual coordinate space** (`0.0` to `1.0` for `x, y, width, height`, plus relative font size `fontSizeNorm` as a fraction of canvas width).
- Physical pixel output dimensions are computed at render time: `pixelWidth = logicalWidth * scaleFactor`.

---

## 2. Deterministic Render Ordering (Painter's Algorithm)

1. **Background Layer:** Solid color, gradient, or subtle paper/pattern tile.
2. **Photo Slots Layer:** For each slot, `ctx.save()`, clip to slot bounds (with slot corner radius), apply `Transform2D` (pan/zoom/rotate), apply photo filter, draw photo, `ctx.restore()`.
3. **Frame Artwork Layer:** Draw selected theme frame SVG/PNG overlay aligned to composition dimensions.
4. **Sticker Layers:** Sorted ascending by `zIndex`, drawn with center-origin translation, rotation, and scale.
5. **Text Layers:** Await `await document.fonts.ready`, measure text wrapping (`TextMeasurer`), draw with exact `Archivo` / `Plus Jakarta Sans` / `Dancing Script` metrics so Vietnamese diacritics render cleanly.
6. **Finishing Pass (Optional):** Subtle film grain or vignette overlay.

---

## 3. High-Resolution Export & Memory Management

- **Device-Aware Bounds (`AUDIT-04`):**
  - Desktop target max long edge: **`2400px`**.
  - Mobile target max long edge: **`1920px`** (prevents iOS Safari `>16.7MP` canvas allocation failures).
- **OffscreenCanvas:** Use `OffscreenCanvas` (inside a Web Worker where supported) for heavy export encoding (`convertToBlob`) so the main UI thread never freezes; fall back transparently to an off-DOM `<canvas>` + `canvas.toBlob()` on browsers without Worker `OffscreenCanvas` text support.
- **Explicit Cleanup:** After `toBlob()` completes, reset temporary canvas dimensions (`canvas.width = 0; canvas.height = 0`) and close any `ImageBitmap` instances (`bitmap.close()`) immediately.
