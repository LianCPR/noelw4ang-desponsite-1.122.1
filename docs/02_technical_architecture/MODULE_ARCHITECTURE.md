# Module Architecture

## 1. Module Boundaries

The system is partitioned into **7 Feature Modules** plus **Core Shared Infrastructure**. Features **must not** import internal components or private hooks from other features; cross-module interaction occurs strictly via **Router navigation + `sessionDraftStore` + `StorageRepository`**.

| Module | Route | Primary Responsibility | Owned State / Domain |
| :--- | :--- | :--- | :--- |
| **Home** | `/` | Landing hero, featured templates/frames, quick entry | Read-only `AssetRegistry` highlights |
| **Photobooth** | `/photobooth` | Camera permission, live preview, countdown, 1/2/3/4/6 strip capture, retake | `photoboothStore` (ephemeral capture session) |
| **Creative Studio** | `/studio` | Non-destructive editing: frames, filters, stickers, text, pan/zoom, undo/redo | `sessionDraftStore` + `EditorHistory` |
| **Frames Gallery** | `/frames` | Browse/filter 6 signature themes, preview compatibility, launch Booth/Studio | Read-only `AssetRegistry` (frames) |
| **Christmas Memories** | `/memories` | Local saved creations, captions, albums/scrapbooks (`P1`), storage meter, delete | `StorageRepository` (`memories`, `albums`) |
| **Postcard Studio** | `/postcards` | Postcard templates, photo slot placement, To/Message/From text, stamps (`P1`) | `sessionDraftStore` (postcard mode) |
| **Export & Share** | Modal + `/export` | Format selection (`PNG`/`JPEG`), bounded rendering, download, native share (`P1`) | `RenderEngine` + `ExportService` |

---

## 2. Dependency Rules

```mermaid
flowchart LR
    F["Feature Modules (home, photobooth, studio, frames, memories, postcards, export)"]
    S["Shared UI & Hooks (components/ui, hooks, i18n)"]
    A["App Stores (sessionDraftStore, uiStore, preferencesStore)"]
    D["Domain (models, geometry, history)"]
    I["Infrastructure (camera, canvas, idb, export)"]

    F --> S
    F --> A
    F --> D
    A --> D
    A --> I
    I --> D
```

- **Forbidden:** `photobooth` importing from `studio/components/*`, or `domain` importing `react` or `window.indexedDB`.
- **Allowed:** `photobooth` calling `sessionDraftStore.loadFromCapture(photos, layout, frameId)` and navigating to `/studio`.

---

## 3. Event & Notification Communication

- **Synchronous State:** Zustand selectors drive reactive UI updates.
- **Cross-Cutting Feedback:** `uiStore` exposes a typed `notify({ type: 'success' | 'warning' | 'error' | 'info', messageKey, params })` queue for bilingual toasts and `aria-live` announcements.
- **Lifecycle Events:** Route transitions away from `/photobooth` trigger an automatic `CameraService.stopAll()` cleanup hook regardless of how the user navigated.
