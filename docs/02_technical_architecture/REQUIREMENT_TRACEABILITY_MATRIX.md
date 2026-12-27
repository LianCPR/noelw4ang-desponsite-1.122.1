# Requirement Traceability Matrix

Maps **Phase 00 Product Requirements** → **Phase 01 UI/UX Specs** → **Phase 02 Technical Components** → **Implementation Phase** → **Acceptance Criteria**.

| Phase 00 Req | Phase 01 UI/UX Spec | Phase 02 Technical Component | Impl Phase | Acceptance Criteria |
| :--- | :--- | :--- | :--- | :--- |
| `REQ-HOME-01`–`05` | `SCREEN_SPECIFICATIONS.md` §1 | `features/home`, `DesktopHeader`, `MobileBottomNav`, `LanguageSwitcher` | Phase 04 | Responsive Home loads; CTAs route to all modules; `EN\|VI` works |
| `REQ-BOOTH-01`, `07`, `08` | `SCREEN_SPECIFICATIONS.md` §2, `DESIGN_STATES.md` | `CameraService`, `PermissionScreen`, `UploadFallback` | Phase 05 | Explicit click required; tracks stop on exit; denied state offers upload |
| `REQ-BOOTH-02`–`06` | `SCREEN_SPECIFICATIONS.md` §2, `RESPONSIVE_DESIGN.md` | `photoboothStore`, `CameraStage`, `Countdown`, `StripReview` | Phase 05 | `1/2/3/4/6` strips capture, individual retake works, front/rear switch works |
| `REQ-STUDIO-01`–`06` | `SCREEN_SPECIFICATIONS.md` §3, `COMPONENT_LIBRARY.md` | `features/studio`, `sessionDraftStore`, `CanvasRenderer`, `ImageProcessing` | Phase 06 | Upload/booth photos edit non-destructively (frames, filters, stickers, text, pan/zoom) |
| `REQ-STUDIO-07`–`09` (`P1`) | `SCREEN_SPECIFICATIONS.md` §3 | `BackgroundsPanel`, `LayoutPanel`, `EditorHistory` | Phase 06 (`P1`) | Undo/redo 25 steps; background & layout adjustments render cleanly |
| `REQ-FRAMES-01`–`04` | `SCREEN_SPECIFICATIONS.md` §4, `VISUAL_IDENTITY.md` | `features/frames`, `AssetRegistry` (6 themes) | Phase 07 | All 6 themes browseable in `en`/`vi` and launch directly into Booth/Studio |
| `REQ-MEM-01`–`03` | `SCREEN_SPECIFICATIONS.md` §5, `DESIGN_STATES.md` | `features/memories`, `StorageRepository` (`idb`), `QuotaService` | Phase 08 | Local save, captions, storage notice, delete + orphan blob cleanup work |
| `REQ-MEM-04`–`05` (`P1`) | `SCREEN_SPECIFICATIONS.md` §5 | `ScrapbookView`, `albums` store, `reopenFromMemory` | Phase 08 (`P1`) | Albums/scrapbook render; saved memories re-open in Studio |
| `REQ-CARD-01`–`03`, `06` | `SCREEN_SPECIFICATIONS.md` §6 | `features/postcards`, `PostcardCanvas`, `ExportModal` | Phase 09 | Postcard templates accept photos & `To/Message/From` text and export |
| `REQ-EXPORT-01`–`04` | `SCREEN_SPECIFICATIONS.md` §7 | `features/export`, `CanvasRenderer`, `DownloadService`, `WebShareService` | Phase 10 | Bounded PNG/JPEG export downloads reliably; native share shown where supported |
| `REQ-I18N-01`–`04` | `BILINGUAL_UI_SPECIFICATION.md`, `TYPOGRAPHY_SYSTEM.md` | `i18next`, `preferencesStore`, `document.fonts.ready`, `<html lang>` | Phase 03–11 | 100% `en`/`vi` key parity; state preserved on switch; `NOELW4ANG` unchanged |
| `REQ-PRIV-01`–`03` | `DESIGN_STATES.md` | `PRIVACY_IMPLEMENTATION.md`, CSP, `CameraService` | Phase 03–12 | Zero photo uploads; `track.stop()` verified; local clear wipes data |
| `REQ-UX-01`–`03` | `RESPONSIVE_DESIGN.md`, `ACCESSIBILITY_SPECIFICATION.md` | `MainLayout`/`WorkspaceLayout`, focus traps, `aria-live`, keyboard canvas controls | Phase 04–11 | WCAG 2.2 AA (`axe-core` clean); mobile & desktop E2E journeys pass |
