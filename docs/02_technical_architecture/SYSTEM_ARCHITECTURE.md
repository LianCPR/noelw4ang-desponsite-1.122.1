# System Architecture

## 1. Architectural Style: Local-First Modular Monolith SPA

The application is designed as a **100% client-side, local-first Modular Monolith Single-Page Application (SPA)** served as static assets (HTML, JS, CSS, fonts, SVG/image creative assets).

### Why Modular Monolith?
- **Solo-Developer Maintainability:** Single repository, single build pipeline, unified TypeScript types, and zero distributed-system overhead.
- **Strict Feature Boundaries:** Each product module (`home`, `photobooth`, `studio`, `frames`, `memories`, `postcards`, `export`) is isolated as an independent feature slice communicating only through shared domain contracts and application services.
- **Future Extensibility:** If an optional backend sharing service (`P2`) is ever added, only the `export` / `sharing` infrastructure adapter changes—the core creative engine and domain layer remain untouched.

---

## 2. Layered Architecture & Dependency Direction

Dependencies flow strictly **downward** (inward toward Domain); inner layers never import outer UI layers:

```mermaid
flowchart TB
    UI["Presentation Layer (Routes, Layouts, Feature UI, Design System)"]
    APP["Application Layer (Zustand Stores, Hooks, Cross-Module Workflows)"]
    DOM["Domain Layer (Pure TS Models, Layout Math, Filter/Asset Schemas, History)"]
    INFRA["Infrastructure Layer (MediaDevices Camera, Canvas 2D Renderer, IndexedDB/idb, i18next, File/Share APIs)"]

    UI --> APP
    APP --> DOM
    APP --> INFRA
    INFRA --> DOM
```

### Layer Responsibilities
1. **Presentation Layer:** React components, Tailwind/design-token primitives, Framer Motion transitions, responsive shells, and WCAG 2.2 AA bindings. Contains zero raw `IndexedDB` or `getUserMedia` calls.
2. **Application Layer:** Zustand stores (`sessionDraftStore`, `photoboothStore`, `uiStore`, `preferencesStore`), orchestration hooks, and cross-module handoff coordinators.
3. **Domain Layer:** Pure TypeScript types and deterministic functions—strip layout geometry, normalized coordinates, non-destructive `CreativeProject` document model, undo/redo command snapshots, and validation rules. Zero browser-DOM dependencies (100% unit-testable in Vitest).
4. **Infrastructure Layer:** Browser API adapters—`CameraService` (`MediaDevices`), `CanvasRenderer` (`Canvas 2D` / `OffscreenCanvas`), `StorageRepository` (`IndexedDB` via `idb`), `I18nService` (`i18next`), and `ExportService` (`Blob` download + `navigator.share`).

---

## 3. Core Services & Shared Infrastructure

- **CameraService:** Singleton lifecycle manager for `MediaStream` acquisition, device enumeration, switching, and guaranteed track disposal.
- **RenderEngine:** Deterministic 2D Canvas pipeline shared between preview thumbnails and high-res PNG/JPEG export.
- **StorageRepository:** Typed IndexedDB gateway managing `photos`, `memories`, `albums`, `drafts`, and quota estimation.
- **AssetRegistry:** Static/lazy-loaded catalog of the 6 frame themes, filters, stickers, backgrounds, and postcard templates with `en`/`vi` metadata.
- **ErrorBoundary & Telemetry-Free Logger:** Module-level React Error Boundaries + in-memory diagnostic ring buffer (no PII or photos ever leave the device).
