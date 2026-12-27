> **OBSOLETE: this describes the project before Phase 05 was finished.** See `docs/08_release/`.

# Onboarding Summary

## 1. Product Understanding

The project is a local-first, bilingual (English/Vietnamese), zero-account Christmas creative web application. It combines a vintage photobooth, photo studio, frame gallery, local memory album, postcard studio, and export/share flow. Users should be able to capture, customize, preserve, and share Christmas memories without uploading photos or creating an account.

The existing repository uses the provisional brand **NOELW4ANG** and tagline "Make Your Christmas Memories." The owner brief uses **CHRISTMAS WONDERLAND** and "A little place for your Christmas memories." This is pending decision `AUDIT-01` and was not changed.

## 2. Actual Architecture

- Client-side React 18 + TypeScript + Vite SPA.
- Tailwind CSS mapped to `--noel-*` CSS variables.
- React Router with `AppShell` layout and placeholder module routes.
- Four Zustand stores: `sessionDraftStore`, `photoboothStore`, `preferencesStore`, `uiStore`.
- IndexedDB via `idb` (`noelw4ang_db`, v1) with four stores and an in-memory fallback.
- `StorageRepository` contract with IndexedDB and in-memory implementations.
- i18next with five namespaces: `common`, `navigation`, `errors`, `home`, `photobooth`.
- Framer Motion with `MotionConfig reducedMotion="user"`.
- Shared UI primitives and a responsive app shell.
- Partial photobooth engine under `src/features/photobooth/`: camera service, capture service, strip renderer, countdown hook, session hook, error mapping.
- Vitest + React Testing Library + `fake-indexeddb`; Playwright with Chromium and mobile Chrome.

Documented target architecture is broader than the current tree: it includes Studio, Frames, Memories, Postcards, Export, an asset registry, a full canvas rendering engine, draft persistence, and shared services. Those are not implemented yet.

## 3. Existing Implementation Status

| Area | Status |
| :--- | :--- |
| Phase 00–02 documentation | Present |
| Phase 03 foundation | Implemented |
| Phase 04 shell, navigation, Home, motion, accessibility | Implemented |
| Phase 05 photobooth engine | Partial scaffold, unwired |
| Photobooth UI/route | Missing; `/photobooth` is a placeholder |
| Creative Studio, Frames, Memories, Postcards, Export | Placeholders only |
| IndexedDB/repository | Implemented foundation |
| i18n en/vi | Implemented for existing UI plus photobooth strings |
| Design tokens and shared primitives | Implemented foundation |
| Photobooth tests | Missing |
| E2E coverage | Only Phase 04 smoke tests |

Newly verified results:

- `npm run typecheck` — passed
- `npm run lint` — passed
- `npm run format:check` — **failed** on `CameraService.ts` and `photoboothStore.ts`
- `npm run test` — 4 files / 12 tests passed
- `npm run build` — passed
- `npm run test:e2e` — 6 tests passed across Chromium and mobile Chrome
- `npm ls` — `vite` and `globals` are transitive, not direct dependencies
- No `.git` directory exists

## 4. Documentation vs. Source Code Relationship

The documentation is detailed and mostly accurate for Phases 00–04, but it is not identical to the current source tree.

Key mismatches:

1. Phase 05 is described as not started, but partial engine files exist; the route is still a placeholder.
2. `docs/05_camera_photobooth/ARCHITECTURE_AUDIT.md` is stale: it says countdown is `3 | 5`, `useObjectUrl` is missing, and the `photobooth` namespace is missing. All three have changed in source.
3. Phase 04 claims all checks pass with zero warnings. Current `format:check` fails on two photobooth files, and tests emit warnings.
4. Architecture docs list `src/config/`, `src/services/`, `src/assets/`, and `src/types/`; actual code uses a smaller foundation structure.
5. Camera/capture/render services are placed inside `features/photobooth/services/` rather than a shared infrastructure folder.
6. The i18n parity test checks keys only, not values or placeholders as documented.
7. Many planned shared/creative components and all non-Home module UIs are not implemented.

All required documents named in the onboarding brief exist. No local Markdown links are broken. Some links use absolute `file:///h:/noelw4ang/...` paths and are not portable.

## 5. Existing Reusable Systems

- `AppShell` and responsive navigation
- `RouteSuspense`, `ErrorBoundary`, `Modal`, `ToastRegion`
- Design tokens and shared UI primitives
- i18n setup and `photobooth`/camera error translations
- Four Zustand stores
- IndexedDB schema and `StorageRepository` with in-memory fallback
- `CameraService`, `useCamera`, `useCountdown`, `PhotoCaptureService`, `PhotoStripRenderer`, `usePhotoboothSession`, `cameraErrors`
- `useObjectUrl`
- Vitest/RTL/fake-indexeddb and Playwright setup

## 6. Missing Infrastructure

- Photobooth page and all camera UI components
- `/photobooth` route wiring and camera cleanup on route leave
- Store-to-engine synchronization
- Engine and camera UI tests
- Safari-safe `roundRect` fallback and device-aware render bounds
- Failure-safe local save / orphan cleanup
- Draft auto-save
- Creative Studio, Frames Gallery, Memories, Postcard Studio, Export & Share UIs
- Asset registry and creative assets
- Shared `BottomSheet`, `ConfirmDialog`, `ExportModal`, and creative preview components
- Camera permission-denied upload fallback destination (Studio/Postcard not implemented)
- Automated accessibility and real-device QA

## 7. Technical Debt and Risks

Highest priority:

1. **Camera leak race:** leaving while permission is pending can leave the stream active.
2. **Concurrent camera start race:** overlapping requests can leak or overwrite streams.
3. **No UI/route:** Phase 05 engine is unreachable.
4. **No tests:** camera/capture/render/session/UI paths are unverified.
5. **Video readiness:** `ready` is set before video playback is confirmed.
6. **Renderer compatibility:** `ctx.roundRect` has no fallback; mobile export cap not applied; date is English-only.
7. **Save atomicity:** partial writes can leave orphan photos.
8. **No capture draft persistence:** refresh/navigation loses captured photos.
9. **Store/engine drift:** permission, device, capturing, mirror, and countdown state are not synchronized.
10. **Missing direct dependencies:** `vite` and `globals` rely on transitive installs.
11. **Formatting failure** in two files.
12. **No version-control repository** in the workspace.
13. **Documentation drift** in the Phase 05 audit and Phase 04 validation claim.

Further detail is in `TECHNICAL_DEBT_AND_RISKS.md`.

## 8. Pending Owner Decisions

Still pending and unchanged:

- `AUDIT-01` — NOELW4ANG vs. CHRISTMAS WONDERLAND brand identity
- `AUDIT-02` — Gallery vs. Frames Gallery and Export & Share information architecture
- `AUDIT-03` — Free Collage P1 proposal
- `OPEN-01` — Default language behavior
- `OPEN-03` — Postcard aspect ratios
- `OPEN-04` — Print-ready export
- `OPEN-05` — Audio cues

Current provisional behavior is preserved. Details are in `PENDING_OWNER_DECISIONS.md`.

## 9. Phase 05 Readiness Assessment

**Conditionally ready after owner approval; not ready to claim complete.**

The existing engine scaffold reduces implementation work, but it is not safe to expose as-is. The critical camera lifecycle race, missing UI and route, missing tests, renderer Safari/mobile gaps, and non-atomic save path must be addressed during Phase 05.

Recommended Phase 05 order:

1. Get owner approval and confirm decisions affecting Phase 05 (`AUDIT-01`, `OPEN-01`, `OPEN-05`; keep other provisional defaults unless approved).
2. Harden `CameraService`/`useCamera` lifecycle and add lifecycle tests.
3. Harden `useCountdown`, capture, renderer, session, and persistence logic with tests.
4. Build Photobooth UI components.
5. Wire `/photobooth`, query params, stage layout, and route cleanup.
6. Complete local save, error/quota recovery, and store synchronization.
7. Add accessibility, responsive validation, Playwright camera tests, and real-device QA.
8. Update Phase 05 documentation and record decisions.

## 10. Onboarding Deliverables

Created under `docs/project_onboarding/`:

1. `PROJECT_OVERVIEW.md`
2. `DOCUMENTATION_AUDIT.md`
3. `SOURCE_CODE_AUDIT.md`
4. `ARCHITECTURE_UNDERSTANDING.md`
5. `DESIGN_SYSTEM_UNDERSTANDING.md`
6. `CURRENT_IMPLEMENTATION_STATUS.md`
7. `TECHNICAL_DEBT_AND_RISKS.md`
8. `PENDING_OWNER_DECISIONS.md`
9. `PHASE_05_READINESS.md`
10. `ONBOARDING_SUMMARY.md`

No source code was modified. No dependencies were installed. No files were deleted or renamed. The validation build regenerated `dist/`.

**PROJECT ONBOARDING COMPLETE — PHASE 05 NOT STARTED.**

Awaiting explicit owner approval before implementing Phase 05.
