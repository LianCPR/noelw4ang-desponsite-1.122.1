# Implementation Roadmap (Phases 03–12)

Each implementation phase separates **MVP (`P0`)** from **Post-MVP (`P1`/`P2`)** scope and defines concrete deliverables, acceptance criteria, risks, and testing requirements.

---

### Phase 03 — Project Foundation & Infrastructure (`P0`)
- **Objectives:** Initialize Vite + React + TypeScript, Tailwind + `--noel-*` design tokens, `i18next` (`en`/`vi`), Zustand stores, `idb` database schema, and Vitest/Playwright harnesses.
- **Deliverables:** Running app skeleton, `tokens.css`, `i18n` parity test, IndexedDB wrapper.
- **Acceptance Criteria:** Build passes, `en`/`vi` key parity test passes, `idb` opens cleanly.
- **Risks:** Font subsetting or Tailwind token mismatch.

### Phase 04 — Core Application & Navigation (`P0`)
- **Objectives:** Implement `MainLayout`, Desktop Header, Mobile Bottom Nav, `EN|VI` Language Switcher, Home (`/`) landing experience, Error Boundaries, and core UI primitives (`Button`, `Card`, `Modal`, `BottomSheet`, `Toast`).
- **Dependencies:** Phase 03.
- **Acceptance Criteria:** Responsive navigation works Desktop/Tablet/Mobile; switching `EN|VI` updates `<html lang>` and UI without reload.

### Phase 05 — Camera & Photobooth (`P0`)
- **Objectives:** Build `CameraService` + `PhotoboothPage` (permission screen, live preview, front/rear switch, `1/2/3/4/6` strip selector, countdown, flash, individual retake, review mode, upload fallback).
- **Dependencies:** Phase 04.
- **Acceptance Criteria:** Camera tracks stop immediately on route leave; all 5 strip formats capture and hand off to `sessionDraftStore`.
- **Risks:** iOS Safari `playsInline` and camera-switch track timing.

### Phase 06 — Creative Studio & Image Processing (`P0`, with `P1` enhancements)
- **Objectives:** Build `CreativeProject` editor, `CanvasRenderer`, pan/zoom photo positioning, filters, stickers, Vietnamese-safe text layers (`P0`); add backgrounds, layout editing, Undo/Redo, and Free Collage (`P1` pending `AUDIT-03`).
- **Dependencies:** Phase 03, 05.
- **Acceptance Criteria:** Preview matches exported output; `document.fonts.ready` ensures crisp Vietnamese text.

### Phase 07 — Frames, Assets & Templates (`P0`)
- **Objectives:** Implement `AssetRegistry` and `FramesPage` (`/frames`) with all 6 signature themes (*Classic Christmas, Vintage Film, Snowy Dream, Cozy Winter, Pink Christmas, Midnight Christmas*) and direct *"Use Frame"* launch.
- **Dependencies:** Phase 04, 06.
- **Acceptance Criteria:** All 6 themes preview and launch cleanly into Photobooth or Studio.

### Phase 08 — Memories, Albums & Local Storage (`P0`, with `P1` albums/scrapbook)
- **Objectives:** Build `MemoriesPage` (`/memories`), local saving, captions, `QuotaService` warning meter, delete confirmation (`P0`); add scrapbook layouts, albums, and Studio re-open (`P1`).
- **Dependencies:** Phase 03, 06.
- **Acceptance Criteria:** Memories persist across reloads; deleting cleans orphaned `PhotoAsset` blobs; `QuotaExceededError` recovers cleanly.

### Phase 09 — Postcards & Gallery (`P0` Postcards, `P1` Gallery/Stamps)
- **Objectives:** Build `PostcardsPage` (`/postcards`) with `4:6` / `6:4` templates (`P0` pending `OPEN-03`), photo placement, editable `To/Message/From`, decorative stamps & bilingual greeting presets (`P1`), and optional Gallery view if approved (`AUDIT-02`).
- **Dependencies:** Phase 06, 07.
- **Acceptance Criteria:** Photos from Photobooth, Studio, or Memories place cleanly into postcard templates.

### Phase 10 — Export & Sharing (`P0` Download, `P1` Native Share, `P2` Print)
- **Objectives:** Build `ExportModal` + `/export`, bounded PNG/JPEG export (`2400px` desktop / `1920px` mobile), direct download (`P0`), `navigator.canShare` native share (`P1`), and optional print-ready presets (`P2` pending `OPEN-04`).
- **Dependencies:** Phase 06, 09.
- **Acceptance Criteria:** PNG & JPEG exports succeed on Desktop and Mobile Safari without tab crashes.

### Phase 11 — Localization, Accessibility & Responsive Polish (`P0` Gate)
- **Objectives:** Complete `en`/`vi` native copy audit, WCAG 2.2 AA audit (keyboard canvas controls, focus traps, `aria-live`), and mobile/tablet layout polish.
- **Dependencies:** Phases 04–10.
- **Acceptance Criteria:** Zero `axe-core` critical violations; zero truncated Vietnamese labels.

### Phase 12 — Testing, Optimization & Release Preparation (`P0` Gate)
- **Objectives:** Full Playwright E2E suite (Desktop + Mobile), real-device iOS/Android camera QA, bundle/CSP verification, and production static build readiness.
- **Dependencies:** Phase 11.
- **Acceptance Criteria:** All E2E journeys pass; CSP verified; zero console errors.
