# Data Flow Architecture

## 1. End-to-End Creative Data Flow

Data flows cleanly from **Capture/Upload → Active Draft → Non-Destructive Edit → Local Memory / Export**, keeping original photo blobs intact in IndexedDB while editing lightweight normalized transforms in memory.

```mermaid
sequenceDiagram
    actor User
    participant Booth as Photobooth UI
    participant Cam as CameraService
    participant Draft as sessionDraftStore
    participant DB as IndexedDB (idb)
    participant Studio as Creative Studio
    participant Render as RenderEngine

    User->>Booth: Grant permission & start 4-strip
    Booth->>Cam: acquireStream(constraints)
    Cam-->>Booth: Live MediaStream
    loop 4 Shots (with optional Retake)
        Booth->>Cam: captureFrame() -> Blob
        Cam-->>Booth: Raw Photo Blob
    end
    Booth->>Cam: stopAll() on exit
    Booth->>DB: Save PhotoAssets (original + thumbnail)
    Booth->>Draft: setProject(strip-4, photoAssetIds)
    User->>Studio: "Customize in Studio"
    Draft-->>Studio: Hydrate canvas immediately
    User->>Studio: Apply frame, filter, sticker, text
    Studio->>Draft: Commit normalized layer updates (Undo stack)
    User->>Render: Export PNG / JPEG
    Render->>DB: Read full-res PhotoAsset blobs
    Render-->>User: Download / Native Share Blob
```

---

## 2. Cross-Module State Preservation Rules

1. **In-Memory Speed + IndexedDB Safety:** While editing in Studio or Postcard Studio, `sessionDraftStore` holds the active `CreativeProject` JSON in memory and debounces auto-save (`~500ms`) into IndexedDB's `drafts` store so accidental tab refreshes can recover the active work.
2. **Language Switch Independence:** `i18next` and `preferencesStore` live independently of `sessionDraftStore`; toggling `en` ↔ `vi` re-renders text labels without touching photo blobs, camera streams, or undo history.
3. **Upload Fallback Parity:** Uploaded files (`image/jpeg`, `image/png`, `image/webp`) are validated, downscaled if exceeding safe decode bounds, stored as `PhotoAsset` records in IndexedDB, and injected into `sessionDraftStore` identically to camera captures.
