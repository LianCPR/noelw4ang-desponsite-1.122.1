# Photobooth Engine Architecture

## 1. Supported Capture Formats

- **Confirmed P0 Formats:**
  - `single` (1 photo)
  - `strip-2` (2-photo vertical strip)
  - `strip-3` (3-photo vertical strip)
  - `strip-4` (4-photo vertical strip)
  - `strip-6` (6-photo 2×3 or vertical strip)
- **Proposed P1 Format (`AUDIT-03`):**
  - `collage` (Free Collage — deferred to P1 pending owner confirmation; domain model already accommodates multi-slot layouts).

---

## 2. Session & Countdown Orchestration

1. **Pre-Session Setup:** User selects format (`1, 2, 3, 4, 6`), optional countdown duration (`3s` default / `5s` option), and optional frame preview (`P1`).
2. **Capture Sequence:**
   - For each remaining slot `i` in `0..N-1`:
     1. Run deterministic countdown (`3 → 2 → 1`) with `aria-live` tick updates and optional muted-by-default audio cue (`P1`).
     2. Trigger **Capture Flash** overlay (`180ms` Warm Ivory, or subtle border pulse under `prefers-reduced-motion`).
     3. Grab current `<video>` frame onto a temporary capture canvas, apply mirror transform if front-facing, and encode as high-quality JPEG/PNG `Blob` + thumbnail `Blob`.
     4. Store in `photoboothStore.slots[i]` and persist `PhotoAsset` to IndexedDB.
     5. Brief pause (`~600ms`) between shots in multi-shot bursts so users can change poses.
3. **Retake Behavior:**
   - Users can tap **Retake** on *any* individual slot index `i` (re-running a single countdown for slot `i` without losing other shots) or **Restart Session** to clear all slots.
4. **Final Composition & Handoff:**
   - Once all slots are filled, `Photobooth` transitions to **Review Mode** (Warm Cream surface) and builds a `CreativeProject` in `sessionDraftStore` ready for **Creative Studio**, **Postcard Studio**, **Christmas Memories**, or **Export & Share**.
