# Photo Strip Rendering

## File

`src/features/photobooth/services/PhotoStripRenderer.ts`

## API

```ts
renderPhotoStrip({
  layoutId: PhotoboothLayoutId,
  photos: CapturedPhoto[],
  brandLabel?: string,   // defaults to APP_CONFIG.brandName
  dateLabel?: string,
  locale?: string,       // defaults to "en-US"
  format?: "png" | "jpeg" | "webp", // defaults to "png"
  quality?: number,      // defaults to 0.95
  maxLongEdge?: number,  // safety cap, defaults to PHOTOBOOTH_QUALITY.stripMaxLongEdge (4096)
  scale?: number,        // multiplier on the layout design size, defaults to PHOTOBOOTH_QUALITY.stripRenderScale (2)
}): Promise<Blob>
```

## Rendering Pipeline

1. Validate that `photos.length >= layout.photoCount`; otherwise throw `RENDER_FAILED`.
2. Wait for `document.fonts.ready` when available.
3. Compute output size from the layout canvas dimensions, scaled down if the longest edge exceeds `maxLongEdge`. The scale is never above 1.
4. Create a canvas and get a 2D context; throw `RENDER_FAILED` if unavailable.
5. Scale the context, enable high-quality smoothing, and draw:
   - cream paper background;
   - subtle outer border;
   - each photo in its layout slot using cover cropping;
   - rounded slot clip and slot border;
   - footer brand label and uppercase date stamp.
6. Encode the canvas and return the Blob.
7. In `finally`, close decoded bitmaps that support `close()` and reset the canvas to `0 × 0`.

## Deterministic Layout

- Slot positions are calculated from layout padding, gap, columns, and rows.
- Slot dimensions are exact 4:3 per layout.
- Image cropping uses explicit source rectangles, so the same inputs produce the same output for a given browser/canvas implementation.
- Footer date can be passed explicitly with `dateLabel`; otherwise it is generated from `locale` using `toLocaleDateString(locale, { month: "short", day: "numeric", year: "numeric" })` and uppercased.

## Compatibility Fallbacks

- **Rounded rectangles**: uses `ctx.roundRect` when available; otherwise traces the same rounded rectangle with `moveTo`, `lineTo`, `quadraticCurveTo`, and `closePath`.
- **Image decoding**: tries `createImageBitmap(blob)`. If unavailable or rejected, falls back to an `Image` element loaded from a revoked object URL.
- **Encoding**:
  - requested format is attempted first;
  - if WebP is requested but the browser returns another type or an empty blob, JPEG is tried;
  - PNG is the final fallback;
  - if all encodings fail, throws `RENDER_FAILED`.
- **Font readiness**: awaits `document.fonts.ready` when supported; CSS font stacks include Georgia and monospace fallbacks.

## Output Sizes

The renderer draws at `scale` (default 2×) times each layout's design size, then clamps the scale so the long edge stays within `maxLongEdge` (4096px) and the pixel area within `PHOTOBOOTH_QUALITY.stripMaxPixels` (14 MP, below the ~16.7 MP iOS canvas limit). Earlier versions never upscaled, so a 4-photo strip was only 720px wide.

| Layout | Design canvas | Output (default) |
| --- | --- | --- |
| 1 | 1200 × 1052 | 2400 × 2104 |
| 2 | 800 × 1300 | 1600 × 2600 |
| 3 | 760 × 1768 | 1520 × 3536 |
| 4 | 720 × 2186 | 1349 × 4096 (long-edge cap applies) |
| 6 | 1200 × 1479 | 2400 × 2958 |

These sizes are asserted in unit tests and were also measured in Chromium: a saved single-photo strip was 2400 × 2104 PNG. This working-master resolution does not decide the Export module's resolution (AUDIT-04 remains pending).

## Reuse

The renderer has no React or store dependencies. It accepts plain Blobs and layout IDs, so future Studio and Export phases can reuse it for composition and export without duplicating canvas logic.

## Tests

`src/test/photoboothEngine.test.ts` covers:

- all five layouts render with exact expected output sizes at 2× and respect the 4096px / 14 MP caps;
- explicit `maxLongEdge` and `scale: 1` overrides are honoured;
- manual rounded-rectangle fallback;
- `roundRect` path when supported;
- localized date stamp and JPEG output;
- image-element fallback when `createImageBitmap` rejects;
- rejection when there are not enough photos.

E2E tests render a real composed strip in Chromium and verify the preview image appears before saving.
