# Image Processing Engine

## 1. Non-Destructive Editing Model

Original captured or uploaded `PhotoAsset` blobs are **never mutated**. All edits—cropping, pan/zoom, rotation, filters, frame overlays, stickers, and text—are stored as declarative parameters inside `CreativeProject` and applied dynamically during preview and export.

---

## 2. Image Loading & Decoding Pipeline

1. **Validation:** Accept `image/jpeg`, `image/png`, `image/webp`; reject unsupported MIME types or oversized corrupt files before decoding.
2. **Safe Decoding:** Use `createImageBitmap(blob)` (with `HTMLImageElement` fallback) and read EXIF orientation automatically (modern browsers respect EXIF in `createImageBitmap`).
3. **Working Downscale for Huge Uploads:** If a user uploads a 24MP+ DSLR/phone photo (`> 4096px` on any edge), generate an internal working `PhotoAsset` capped at `2400px` long edge during import to protect mobile memory while preserving sharp export quality.

---

## 3. Supported Image Operations

- **Geometric Transforms:** Aspect-fill cropping per slot, pan (`x, y`), zoom (`scale`), and `rotation` stored in normalized `Transform2D`.
- **Filters (`FilterConfig`):**
  - Curated presets (*Original, Warm Cocoa, Vintage 94, Frost, Golden Hour, Rosé*).
  - Core parameters: `brightness`, `contrast`, `saturation`, `warmth` (color temperature shift), `vignette`, `filmGrain` (procedural noise overlay), and optional `blur`.
  - **Cross-Browser Consistency:** Avoid relying solely on `CanvasRenderingContext2D.filter` (which has inconsistent Safari support). For export, apply deterministic **pixel/color-matrix** or **layered composite** passes so Chrome, Firefox, and Safari produce identical results.
- **Composition Layers:**
  - Background fill/pattern → Cropped & filtered photo slots → Frame artwork overlay → Sticker layers → Text layers → Optional subtle snow/light overlay.
