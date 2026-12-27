# Editor Architecture

## 1. Workspace & Viewport Design

The **Creative Studio** (`/studio`) and **Postcard Studio** (`/postcards`) share a unified editor core:
- **Canvas Viewport:** Responsive, centered stage that scales the active composition to fit available space without scrolling, supporting pointer/touch pan & zoom on photos and direct manipulation (drag, scale, rotate) on stickers and text.
- **Accessible Alternative Controls:** Every selected sticker, text layer, or photo slot also exposes accessible button/slider controls (Nudge X/Y, Scale `+/-`, Rotate, Delete) so keyboard and screen-reader users have 100% parity.

---

## 2. Tool Panel Architecture

- **Single Active Panel:** Only one tool category (`Frames`, `Filters`, `Stickers`, `Text`, `Background`, `Layout`) is open at a time—preventing pro-software clutter.
- **Desktop:** Left vertical icon rail + `280px` drawer panel.
- **Mobile:** Bottom tab strip + `35%–40%` height slide-up sheet so the canvas remains visible above.

---

## 3. History, Reset, Save & Export

- **Undo / Redo:** Driven by `sessionDraftStore`'s 25-step `CreativeProject` JSON snapshot stack (`past`, `present`, `future`). Continuous drags/sliders commit on release.
- **Reset:** *"Reset Edits"* restores the original captured/uploaded photos without deleting the underlying `PhotoAsset` blobs, with a confirmation dialog if edits exist.
- **Save to Memories:** Renders a crisp preview thumbnail + stores `MemoryItem` (with full `CreativeProject` snapshot so it can be re-edited later in `P1`) into IndexedDB.
- **Export:** Opens `ExportModal` directly over the workspace without leaving the editor.
