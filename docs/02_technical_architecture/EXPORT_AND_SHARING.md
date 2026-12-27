# Export & Sharing Architecture

## 1. Export Pipeline (`RenderEngine` + `ExportService`)

**Export & Share** operates primarily as a contextual `ExportModal` (reachable from Photobooth Review, Creative Studio, Postcard Studio, and Christmas Memories) plus a `/export` fallback route.

### Rendering & Encoding Steps
1. **Await Fonts:** `await document.fonts.ready` ensures `Archivo`, `Plus Jakarta Sans`, and `Dancing Script` render Vietnamese diacritics accurately.
2. **Compute Bounded Dimensions (`AUDIT-04`):**
   - Desktop cap: `2400px` long edge.
   - Mobile cap: `1920px` long edge (prevents iOS Safari Canvas memory exhaustion).
3. **Composite Layers:** Execute deterministic Painter's Algorithm render (`CanvasRenderer`) into `OffscreenCanvas` (or off-DOM `<canvas>`).
4. **Encode Blob:**
   - **PNG (`image/png`):** Lossless; best for crisp typography, stickers, and graphic frames.
   - **JPEG (`image/jpeg`, quality `0.92`):** Smaller file size; ideal for photo-heavy strips and quick messaging shares.
5. **Cleanup:** Immediately release `ImageBitmap`s and zero out temporary canvas dimensions.

---

## 2. Download & Native Share

- **Direct Download (`DownloadService`):** Creates a temporary Object URL from the exported `Blob`, triggers `<a download="noelw4ang-memory-YYYYMMDD.png">`, and revokes the URL after a short tick. On iOS Safari where `download` behavior can open a preview tab, provide clear bilingual guidance if needed (*"Long-press image to Save to Photos"* as fallback).
- **Native Web Share (`WebShareService`, `P1`):** Feature-detect `navigator.canShare?.({ files: [file] })`. When supported (primarily mobile Safari/Chrome), display **"Share"** button to open the OS share sheet directly with the exported image `File`. Hide or disable cleanly on unsupported desktop browsers.
- **Error Handling:** Wrap `toBlob` and `share` in try/catch (ignoring user-cancelled `AbortError` on `navigator.share`) and show bilingual retry feedback on genuine failures.
