# Routing Architecture

## 1. Route Table (React Router)

| Path | Component (Lazy-Loaded) | Layout Shell | Notes |
| :--- | :--- | :--- | :--- |
| `/` | `HomePage` | `MainLayout` | Landing hero, featured templates & frames |
| `/photobooth` | `PhotoboothPage` | `StageLayout` (live) / `MainLayout` (review) | Accepts `?frame=<id>&layout=<1\|2\|3\|4\|6>` |
| `/studio` | `StudioPage` | `WorkspaceLayout` | Hydrates from `sessionDraftStore` or shows upload/booth prompt |
| `/frames` | `FramesPage` | `MainLayout` | 6 signature themes; `?theme=<id>` filter |
| `/memories` | `MemoriesPage` | `MainLayout` | Local IndexedDB album, storage meter, captions |
| `/postcards` | `PostcardsPage` | `WorkspaceLayout` | Postcard templates, photo slot, greeting editor |
| `/export` | `ExportPage` | `MainLayout` | Direct fallback route; primary UX uses `ExportModal` overlay |
| `*` | `NotFoundPage` | `MainLayout` | Friendly bilingual 404 with Home & Photobooth CTAs |

---

## 2. Navigation Guards & Lifecycle Hooks

1. **Camera Cleanup on Route Leave:** `PhotoboothPage` unmounts and runs a route-leave effect calling `CameraService.stopAll()` so `MediaStream` tracks never stay active after navigating away.
2. **Unsaved Draft Protection:** When `sessionDraftStore.isDirty` is `true` and the user clicks a top-level nav link (other than intentional handoffs like Studio → Postcard or Export), `useBlocker` / navigation guard prompts a gentle bilingual confirmation or auto-saves the active draft to IndexedDB `drafts` so work is never lost.
3. **Scroll & Focus Restoration:** Route changes scroll to top (for `MainLayout` pages) and move keyboard focus to the page `<h1>` or skip-link target for screen-reader orientation.
