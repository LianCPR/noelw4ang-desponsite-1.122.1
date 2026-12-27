> **OBSOLETE: this describes the project before Phase 05 was finished.** See `docs/08_release/`.

# Documentation Audit

## 1. Inventory

| Folder | Markdown files | Status |
| :--- | :---: | :--- |
| `docs/00_product_foundation/` | 12 | All required documents present |
| `docs/01_ui_ux_design/` | 16 | All required documents present |
| `docs/02_technical_architecture/` | 33 | All required documents present |
| `docs/03_project_foundation/` | 13 | All required documents present |
| `docs/04_core_application/` | 10 | All required documents present |
| `docs/05_camera_photobooth/` | 1 | `ARCHITECTURE_AUDIT.md` exists, although Phase 05 is not started |
| **Total** | **85** | No missing required document |

`README.md` exists. Every required document named in the onboarding brief exists. The Phase 05 audit is not named in the brief's required-reading list, but it exists and was read for this audit.

## 2. Link and Reference Check

A local Markdown link scan was run across `docs/`.

- **Broken local links found:** 0
- The scan resolved both root-relative paths such as `docs/01_ui_ux_design/DESIGN_TOKENS.md` and absolute links such as `file:///h:/noelw4ang/...`.
- **Portability issue:** Many links use absolute `file:///h:/noelw4ang/...` paths. They work in this workspace but are not portable to another machine or repository path.
- `docs/05_camera_photobooth/ARCHITECTURE_AUDIT.md` mentions "`05.8`" but no `05.8` document exists. This is an internal phase reference, not a broken Markdown link.

## 3. Documentation Strengths

- Product vision, scope, requirements, personas, journeys, privacy rules, and success metrics are detailed and consistent.
- Design system documentation is implementation-oriented: tokens, colors, typography, components, states, responsive rules, motion, accessibility, and bilingual copy.
- Architecture documents cover system layers, modules, domain models, camera lifecycle, photobooth sessions, rendering, storage, privacy, testing, and decisions.
- Phase 03 and Phase 04 documents accurately describe most of the implemented foundation code.
- Decision records explicitly separate confirmed decisions from proposed or pending decisions.

## 4. Documentation vs. Source Code Findings

| Area | Documentation says | Source code shows | Assessment |
| :--- | :--- | :--- | :--- |
| Brand | `NOELW4ANG`, with `AUDIT-01` pending | `APP_CONFIG.brandName = "NOELW4ANG"`, package `noelw4ang`, database `noelw4ang_db` | Code follows provisional default; owner brief uses `CHRISTMAS WONDERLAND`; still pending |
| Phase 05 status | Phase 04 summary says ready for Phase 05; Phase 05 audit says `/photobooth` is a placeholder and engine files are planned | Engine files and photobooth i18n exist; `/photobooth` still renders `ModuleShellPage`; no `PhotoboothPage` or UI components | **Partial Phase 05 work exists but is not wired** |
| Phase 05 audit details | Audit says `photoboothStore.countdownSeconds` is typed `3 \| 5`; i18n has no `photobooth` namespace; `useObjectUrl` does not exist | `CountdownOption = 0 \| 3 \| 5 \| 10`; `photobooth` namespace is registered in `en`/`vi`; `src/hooks/useObjectUrl.ts` exists | **Audit is stale relative to source** |
| Phase 04 validation claim | `PHASE_04_SUMMARY.md` says all checks pass with zero errors and zero warnings | `npm run format:check` currently fails on `CameraService.ts` and `photoboothStore.ts` | Claim was likely true before the partial Phase 05 files were added; it is not true for the current tree |
| Folder structure | Architecture docs show `src/config/`, `src/services/camera/`, `src/services/canvas/`, `src/services/storage/`, `src/services/export/`, `src/assets/`, `src/types/` | Actual code uses `src/app/config/`, `src/features/photobooth/services/`, `src/infrastructure/`, `src/hooks/`, and has no `src/services/`, `src/assets/`, or `src/types/` | **Architecture documents describe the target structure, not the current tree** |
| Camera layer | `SYSTEM_ARCHITECTURE.md` places `CameraService` in Infrastructure | `CameraService` lives in `src/features/photobooth/services/CameraService.ts` | Feature-layer placement is a deviation from the documented layer model |
| i18n namespaces | Phase 02 lists module namespaces including `booth`, `studio`, `frames`, `memories`, `postcards`, `export` | Actual namespaces: `common`, `navigation`, `errors`, `home`, `photobooth` | Only implemented namespaces exist; target names differ (`booth` vs `photobooth`) |
| i18n test | `TESTING_STRATEGY.md` says the parity test checks keys, non-empty values, and interpolation placeholders | `src/test/i18n.test.ts` checks key equality only | Test is weaker than documented |
| Photobooth UI | `FRONTEND_FOLDER_STRUCTURE.md` and `SCREEN_SPECIFICATIONS.md` describe permission screen, camera stage, countdown, layout selector, review, upload fallback | No `src/features/photobooth/components/` or `PhotoboothPage.tsx` exists | Not implemented |
| Shared components | `COMPONENT_LIBRARY.md` and architecture docs list `BottomSheet`, `ConfirmDialog`, `ExportModal`, `PhotoStripPreview`, `FrameThumbnail`, `PolaroidCard`, navigation components | Implemented UI primitives are `Button`, `IconButton`, `Container`, `Card`, `Surface`, `Typography`, `LoadingIndicator`, `Skeleton`, `EmptyState`, `ErrorState`, `Modal`; `AppShell` contains navigation | Many planned shared/creative components are missing |
| Testing status | Phase 03 says Playwright browsers are not installed; Phase 04 says E2E passes | Playwright cache is present; `npm run test:e2e` passed 6 tests on Chromium and mobile Chrome | Current environment can run E2E; Phase 03 note is historical |
| Test counts | Phase 03 says 4 files / 9 tests; Phase 04 says integration tests pass | Current `npm run test` reports 4 files / 12 tests | Test count grew; current files pass |
| README | Lists Phase 00–03 index links only; says tagline "Make Your Christmas Memories." | Phase 04 and Phase 05 docs exist; owner brief uses "A little place for your Christmas memories." | README is incomplete relative to current docs |
| Database migration | `DATA_MIGRATION_AND_RECOVERY.md` describes migration failure recovery dialog and orphan cleanup | `noelDb.ts` has only version 1 upgrade; no recovery dialog or orphan cleanup implementation | Planned, not implemented |
| Storage quota | `STORAGE_STRATEGY.md` describes `QuotaService` and warning banner | `estimateStorageUsage()` exists at 80% threshold; no quota service class, no `QuotaExceededError` UI except translated messages and save error key | Partially implemented |
| Draft persistence | `DATA_FLOW.md` and `STATE_MANAGEMENT.md` describe debounced draft auto-save to IndexedDB | `sessionDraftStore` is in-memory only; repository has draft methods but no auto-save wiring | Not implemented |
| Export bounds | `CANVAS_RENDERING_ENGINE.md` says mobile cap 1920px / desktop 2400px | `PhotoStripRenderer.ts` uses fixed layout dimensions; layout 4 is 720×2120, above the mobile cap; no device-aware cap | Partial engine does not follow the documented cap |
| OffscreenCanvas | `CANVAS_RENDERING_ENGINE.md` describes OffscreenCanvas/worker export | `PhotoStripRenderer.ts` uses a main-thread `<canvas>` and `canvas.toBlob` | Not implemented |
| Error boundaries | `FRONTEND_ARCHITECTURE.md` describes route-level error boundaries, global ExportModal, and ConfirmDialog | `RouteSuspense` wraps each route in `ErrorBoundary`; no ExportModal or ConfirmDialog | Route-level boundary exists; global creative components do not |

## 5. Stale or Conflicting Statements to Track

1. **Phase 05 status conflict:** The onboarding brief says Phase 05 is not started. The repository contains partial Phase 05 domain, hook, service, utility, i18n, and store work. The route still shows a placeholder. Treat the work as an **unfinished, unwired scaffold**, not a completed phase.
2. **Brand/tagline conflict:** Existing docs and code use `NOELW4ANG` and "Make Your Christmas Memories." The owner brief uses `CHRISTMAS WONDERLAND` and "A little place for your Christmas memories." Do not silently change either.
3. **`docs/05_camera_photobooth/ARCHITECTURE_AUDIT.md` is outdated:** It describes pre-engine baseline conditions. It must be updated during Phase 05 implementation, not treated as current source truth.
4. **Phase 04 "zero warnings" claim:** Current tests emit React Router future-flag warnings and an expected storage fallback console warning. Current `format:check` fails. The Phase 04 claim does not describe the current tree.
5. **Architecture folder paths:** Phase 02's folder structure is a target layout. Current code is a simpler foundation layout. Do not create duplicate layers just to match the document.

## 6. Recommended Documentation Actions (Not Done in Onboarding)

- Keep Phase 00–04 documents unchanged unless the owner approves edits.
- After Phase 05 implementation, update or replace `docs/05_camera_photobooth/ARCHITECTURE_AUDIT.md` and add Phase 05 implementation docs.
- Add Phase 04 and later links to `README.md` when documentation is next updated.
- Replace absolute `file:///h:/noelw4ang/...` links with repository-relative links when docs are next maintained.
- Record the resolution of `AUDIT-01` through `OPEN-05` in the decision register before locking brand and UI copy.
