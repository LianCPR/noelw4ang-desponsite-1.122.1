# Cross-Module Workflows

## 1. Primary End-to-End Workflow

```mermaid
flowchart LR
    B["Photobooth: Capture 4-Strip"] -->|"loadFromPhotobooth()"| S["Creative Studio: Filter, Sticker, Text"]
    S -->|"saveMemory()"| M["Christmas Memories: Save & Organize in Album"]
    M -->|"loadIntoPostcard()"| P["Postcard Studio: Add Wishes & Stamps"]
    P -->|"openExportModal()"| E["Export & Share: PNG/JPEG Download or Native Share"]
```

---

## 2. Detailed Handoff Contracts

1. **Frames Gallery → Photobooth or Creative Studio:**
   - User selects a frame (e.g., *Midnight Christmas*) and taps **"Use in Photobooth"** or **"Use in Studio"**.
   - App sets `sessionDraftStore.setSelectedFrame(frameId)` (or passes `?frame=midnight-01`) and navigates to `/photobooth` or `/studio`.
2. **Photobooth → Creative Studio / Postcard Studio / Export:**
   - On strip completion, Photobooth saves `PhotoAsset`s to IndexedDB, constructs a `CreativeProject` in `sessionDraftStore`, and presents Review Mode.
   - Tapping **"Customize in Studio"** navigates to `/studio` with all captured photos already placed in their strip slots.
   - Tapping **"Make Postcard"** navigates to `/postcards` with the assembled strip or primary photo ready for placement.
3. **Creative Studio → Christmas Memories:**
   - Tapping **"Save to Memories"** renders a crisp `renderedPreviewBlob` via `RenderEngine`, writes `MemoryItem` (including full `CreativeProject` JSON snapshot) to IndexedDB, and displays a success toast with a quick link to `/memories`.
4. **Christmas Memories → Creative Studio / Postcard Studio (`P1` Re-Edit):**
   - Opening a saved `MemoryItem` and tapping **"Edit in Studio"** hydrates `sessionDraftStore` from `memory.projectSnapshot`—preserving non-destructive layers.
5. **Upload Fallback Handoff:**
   - From Photobooth's permission-denied screen, **"Upload Photos Instead"** opens a file picker (or navigates to `/studio` with file picker trigger), creates `PhotoAsset`s, and lands directly in Creative Studio.
