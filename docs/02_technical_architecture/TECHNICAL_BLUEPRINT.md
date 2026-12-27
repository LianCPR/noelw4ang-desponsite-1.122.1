# Technical Blueprint (Consolidated)

## 1. Product Technical Overview

This blueprint defines the complete client-side architecture for **NOELW4ANG** *(provisionally retaining Phase 00/01 brand name pending owner sign-off on `AUDIT-01`: `NOELW4ANG` vs. `CHRISTMAS WONDERLAND`)*. It delivers a zero-backend, privacy-first, bilingual (`en` / `vi`), responsive Christmas photobooth, creative studio, postcard maker, and local memory album.

---

## 2. Architecture & Stack Summary

- **Architecture Style:** Feature-sliced **Modular Monolith SPA** with strict downward dependency layers (`Presentation → Application → Domain ← Infrastructure`).
- **Recommended Stack:** React 18 + TypeScript + Vite, Tailwind CSS (`--noel-*` tokens), Framer Motion (`reducedMotion="user"`), React Router, Zustand (4 focused stores), MediaDevices API, Canvas 2D (+ `OffscreenCanvas` where supported), IndexedDB (`idb`), `i18next` + `react-i18next`, Vitest + RTL + Playwright.
- **Core Modules & Boundaries:** Home (`/`), Photobooth (`/photobooth`), Creative Studio (`/studio`), Frames Gallery (`/frames`), Christmas Memories (`/memories`), Postcard Studio (`/postcards`), and contextual Export & Share (`ExportModal` + `/export`). *(Note: `Gallery` vs. `Export & Share` alignment is tracked in `AUDIT-02`.)*

---

## 3. Creative Engine & Data Summary

- **Camera Engine (`CameraService`):** Explicit user-triggered `getUserMedia`, multi-camera switching (stopping old tracks first), mirror mode, iOS Safari `playsInline` support, immediate `track.stop()` on exit/hide, and friendly upload fallback.
- **Photobooth Engine:** Supports `1, 2, 3, 4, 6`-photo strips (`P0`) and extensible `collage` slots (`P1` pending `AUDIT-03`), deterministic countdown, individual shot retake, and direct Studio/Postcard handoff.
- **Image Processing & Canvas Engine:** Non-destructive JSON `CreativeProject` model, normalized `0..1` coordinate space for CSS/Canvas parity, Safari-safe filter pipeline, `document.fonts.ready` wait for Vietnamese diacritics, and bounded export (`2400px` desktop / `1920px` mobile).
- **Local-First Storage (`idb`):** `photos`, `memories`, `albums`, `drafts` stores in IndexedDB + tiny `preferences` in `localStorage`; thumbnail-first pagination, `useObjectUrl` cleanup, `QuotaService` 80% warning (`OPEN-02`), and Private Mode in-memory fallback.

---

## 4. Cross-Cutting Engineering Guarantees

- **Integration:** `sessionDraftStore` preserves active work across module hops and in-place `EN | VI` switches.
- **Performance:** Route/asset lazy loading, GPU-only (`transform`/`opacity`) motion, bounded image decoding.
- **Accessibility:** WCAG 2.2 AA contrast, dynamic `<html lang>`, keyboard canvas controls, `aria-live` countdowns/toasts, `prefers-reduced-motion`.
- **Security & Privacy:** Zero photo uploads, strict MIME/size validation, no user SVG DOM injection, CSP-ready static build.
- **Browser Compatibility:** Explicit feature detection for `getUserMedia`, `IndexedDB`, `OffscreenCanvas`, and `navigator.canShare` with safe fallbacks.

---

## 5. Detailed Reference Index

For full specifications, see:
- **Audit & Decisions:** [TECHNICAL_AUDIT.md](file:///h:/noelw4ang/docs/02_technical_architecture/TECHNICAL_AUDIT.md) · [PHASE_02_DECISION_REGISTER.md](file:///h:/noelw4ang/docs/02_technical_architecture/PHASE_02_DECISION_REGISTER.md)
- **System & Frontend:** [SYSTEM_ARCHITECTURE.md](file:///h:/noelw4ang/docs/02_technical_architecture/SYSTEM_ARCHITECTURE.md) · [MODULE_ARCHITECTURE.md](file:///h:/noelw4ang/docs/02_technical_architecture/MODULE_ARCHITECTURE.md) · [DOMAIN_MODEL.md](file:///h:/noelw4ang/docs/02_technical_architecture/DOMAIN_MODEL.md) · [FRONTEND_FOLDER_STRUCTURE.md](file:///h:/noelw4ang/docs/02_technical_architecture/FRONTEND_FOLDER_STRUCTURE.md) · [STATE_MANAGEMENT.md](file:///h:/noelw4ang/docs/02_technical_architecture/STATE_MANAGEMENT.md) · [ROUTING_ARCHITECTURE.md](file:///h:/noelw4ang/docs/02_technical_architecture/ROUTING_ARCHITECTURE.md)
- **Creative Engine:** [CAMERA_ENGINE.md](file:///h:/noelw4ang/docs/02_technical_architecture/CAMERA_ENGINE.md) · [PHOTOBOOTH_ENGINE.md](file:///h:/noelw4ang/docs/02_technical_architecture/PHOTOBOOTH_ENGINE.md) · [IMAGE_PROCESSING_ENGINE.md](file:///h:/noelw4ang/docs/02_technical_architecture/IMAGE_PROCESSING_ENGINE.md) · [CANVAS_RENDERING_ENGINE.md](file:///h:/noelw4ang/docs/02_technical_architecture/CANVAS_RENDERING_ENGINE.md) · [CREATIVE_ASSET_SYSTEM.md](file:///h:/noelw4ang/docs/02_technical_architecture/CREATIVE_ASSET_SYSTEM.md) · [EDITOR_ARCHITECTURE.md](file:///h:/noelw4ang/docs/02_technical_architecture/EDITOR_ARCHITECTURE.md)
- **Data, Integration & Quality:** [DATABASE_SCHEMA.md](file:///h:/noelw4ang/docs/02_technical_architecture/DATABASE_SCHEMA.md) · [STORAGE_STRATEGY.md](file:///h:/noelw4ang/docs/02_technical_architecture/STORAGE_STRATEGY.md) · [CROSS_MODULE_WORKFLOWS.md](file:///h:/noelw4ang/docs/02_technical_architecture/CROSS_MODULE_WORKFLOWS.md) · [EXPORT_AND_SHARING.md](file:///h:/noelw4ang/docs/02_technical_architecture/EXPORT_AND_SHARING.md) · [TESTING_STRATEGY.md](file:///h:/noelw4ang/docs/02_technical_architecture/TESTING_STRATEGY.md) · [PERFORMANCE_STRATEGY.md](file:///h:/noelw4ang/docs/02_technical_architecture/PERFORMANCE_STRATEGY.md) · [ACCESSIBILITY_ENGINEERING.md](file:///h:/noelw4ang/docs/02_technical_architecture/ACCESSIBILITY_ENGINEERING.md) · [SECURITY_AND_RELIABILITY.md](file:///h:/noelw4ang/docs/02_technical_architecture/SECURITY_AND_RELIABILITY.md)
