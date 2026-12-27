# Phase 02 — Technical Decision Log

Every major architectural decision records: **Decision, Reasoning, Alternatives, Trade-offs, Risks, Consequences, and Status (`CONFIRMED` vs. `PROPOSED`)**.

---

## 1. Confirmed Architectural Decisions

| ID | Decision | Reasoning | Status |
| :--- | :--- | :--- | :--- |
| `TD-01` | **Zero-Backend Static SPA** | Phase 00/02 mandate local-first privacy, zero accounts, and no server requirement for MVP. | **CONFIRMED** |
| `TD-02` | **Local-Only Photo Processing & Storage** | Photos never leave the device; camera streams stop immediately on exit (`REQ-PRIV-01`–`03`). | **CONFIRMED** |
| `TD-03` | **Bilingual Parity (`en` default, `vi` secondary)** | `en`/`vi` required across all modules, errors, and accessibility labels (`REQ-I18N-01`–`04`). | **CONFIRMED** |

---

## 2. Proposed Architectural Decisions (Pending Owner / Blueprint Sign-Off)

### `TD-04` — Architectural Style: Modular Monolith SPA
- **Decision:** Structure the frontend as a **feature-sliced Modular Monolith** inside a single Vite/React/TS repository.
- **Reasoning:** Optimal for a solo developer—clear module boundaries (`photobooth`, `studio`, `frames`, `memories`, `postcards`, `export`) without micro-frontend overhead.
- **Alternatives:** Micro-frontends (excessive complexity), flat component soup (unmaintainable).
- **Trade-offs:** Requires disciplined import rules (features cannot reach into each other's internals; communicate via shared `domain` + `stores` + `services`).
- **Risks:** Accidental tight coupling between Studio and Photobooth if shared draft contracts are bypassed.
- **Status:** **PROPOSED**

### `TD-05` — Brand & Module Alignment (`AUDIT-01`, `AUDIT-02`, `AUDIT-03`)
- **Decision:** Provisionally retain **`NOELW4ANG`** (`APP_BRAND` constant), map **Frames** (`/frames`), **Memories** (`/memories`), and **Export & Share** (contextual modal + `/export`), and defer **Free Collage** to `P1`.
- **Reasoning:** Respects Phase 00/01 authority while keeping data models extensible for `CHRISTMAS WONDERLAND` rename, `Gallery` view, or `Free Collage` layers.
- **Status:** **PROPOSED (Requires Owner Approval)**

### `TD-06` — State Management: Zustand + Ephemeral Draft Store
- **Decision:** Use **Zustand** with separate domain slices (`sessionDraftStore`, `photoboothStore`, `uiStore`, `preferencesStore`) rather than one monolithic store.
- **Reasoning:** Prevents high-frequency canvas pointer updates from re-rendering navigation or gallery components.
- **Alternatives:** React Context (causes broad re-renders), Redux Toolkit (heavier boilerplate).
- **Status:** **PROPOSED**

### `TD-07` — Non-Destructive Creative Document Model + Canvas 2D Engine
- **Decision:** Store creative compositions as lightweight **JSON document graphs** (referencing source photo IDs/blobs + normalized transforms, filter params, sticker layers, text layers) and render via **Canvas 2D** (using custom pixel/lookup or SVG filter pipelines for Safari parity).
- **Reasoning:** Keeps original photos recoverable, enables fast Undo/Redo, and avoids storing duplicate full-res bitmaps per edit.
- **Risks:** `ctx.filter` behaves inconsistently on older Safari; mitigated via explicit pixel/color-matrix helpers for export.
- **Status:** **PROPOSED**

### `TD-08` — Storage Layer: IndexedDB (`idb`) + `localStorage` for Tiny Prefs
- **Decision:** Store photo blobs, thumbnails, memories, albums, and active auto-saved project drafts in **IndexedDB** via `idb`; store only `lang` and lightweight UI preferences in `localStorage`.
- **Reasoning:** `localStorage` is synchronous and capped at ~5MB; IndexedDB supports binary `Blob` storage asynchronously.
- **Risks:** Private browsing / quota limits; mitigated via `navigator.storage.estimate()`, 80% warning (`OPEN-02`), and graceful `QuotaExceededError` handling.
- **Status:** **PROPOSED**

### `TD-09` — Bounded Device-Aware Export (`AUDIT-04`)
- **Decision:** Cap rendered export long edge at `2400px` (Desktop) / `1920px` (Mobile) with PNG and JPEG (`0.92`) support, awaiting `document.fonts.ready` before drawing text.
- **Reasoning:** Prevents iOS Safari canvas memory crashes while delivering crisp social/keepsake quality.
- **Status:** **PROPOSED**

### `TD-10` — Unresolved Policy Defaults (`OPEN-01`, `OPEN-03`, `OPEN-04`, `OPEN-05`)
- **Decision:** Provisional defaults: `en` default (with optional `vi` browser-locale detection `OPEN-01`), `4:6` & `6:4` postcards in `P0` (`OPEN-03`), Print-Ready PDF/300DPI in `P2` (`OPEN-04`), Audio cues muted by default in `P1` (`OPEN-05`).
- **Status:** **PROPOSED (Requires Owner Approval)**
