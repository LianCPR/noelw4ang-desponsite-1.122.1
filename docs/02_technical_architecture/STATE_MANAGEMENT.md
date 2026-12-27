# State Management Architecture

## 1. Store Separation Strategy (Zustand)

State is split into **4 focused Zustand stores** so high-frequency updates (e.g., dragging a sticker or camera countdown ticks) never trigger unnecessary re-renders in unrelated parts of the UI:

| Store | Scope | Persistence | Responsibilities |
| :--- | :--- | :--- | :--- |
| **`sessionDraftStore`** | Active creative work | In-memory + debounced (`500ms`) IndexedDB `drafts` | Active `CreativeProject`, `Undo/Redo` stacks, `isDirty` flag, handoff actions (`loadFromPhotobooth`, `loadFromUpload`, `loadFromMemory`, `applyFrame`) |
| **`photoboothStore`** | Ephemeral capture session | Memory only (cleared on exit) | Permission status, active `deviceId`, strip layout (`1\|2\|3\|4\|6`), countdown state, captured slot blobs, retake index |
| **`preferencesStore`** | User settings | `localStorage` | `language` (`en` \| `vi`), `lastExportFormat` (`png` \| `jpeg`), `audioCuesEnabled` (default `false`) |
| **`uiStore`** | Global UI chrome | Memory only | Active `ExportModal` state, `Toast` queue, `ConfirmDialog` state, mobile nav sheet open/close |

---

## 2. Undo / Redo Architecture (`EditorHistory`)

- **Pattern:** Bounded **Immutable Command/Snapshot Stack** inside `sessionDraftStore` (`past: CreativeProject[]`, `present: CreativeProject`, `future: CreativeProject[]`), capped at **25 steps** to keep memory tiny (since `CreativeProject` is pure JSON without binary blobs).
- **Coalescing:** Continuous drag/zoom/slider gestures coalesce into a single history entry on `pointerup` / `changeEnd` rather than pushing 60 snapshots per second.

---

## 3. Object URL Lifecycle Management

- Rendering `Blob` images from IndexedDB in `<img>` tags requires `URL.createObjectURL(blob)`.
- A centralized `useObjectUrl(blob)` hook (and `BlobUrlCache`) ensures every created Object URL is **explicitly revoked** (`URL.revokeObjectURL`) on unmount or blob replacement, preventing memory leaks during long editing/browsing sessions.
