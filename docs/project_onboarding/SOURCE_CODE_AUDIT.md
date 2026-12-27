> **OBSOLETE: this describes the project before Phase 05 was finished.** See `docs/08_release/`.

# Source Code Audit

## 1. Repository Inventory

No `.git` directory exists in the workspace, so `git status` and history checks are unavailable. The workspace contains:

- `src/app/` — bootstrap, providers, config, router, layout shell, storage context
- `src/components/ui/` — shared UI primitives
- `src/components/shared/` — error boundary, language switcher, toast, motion primitives
- `src/domain/` — pure TypeScript models and storage repository contract
- `src/infrastructure/` — IndexedDB schema, repositories, storage bootstrap
- `src/stores/` — four Zustand stores
- `src/i18n/` — i18next setup and `en`/`vi` JSON resources
- `src/features/home/` — Home page and frame concept data
- `src/features/photobooth/` — partial Phase 05 domain, hooks, services, utilities
- `src/features/shared/` — `ModuleShellPage` placeholder
- `src/features/errors/` — `NotFoundPage`
- `src/hooks/` — `useObjectUrl`
- `src/styles/` — design tokens and global styles
- `src/test/` — Vitest setup and tests
- `e2e/` — one Playwright smoke suite
- `docs/` — 85 Markdown files plus this onboarding directory
- `dist/` — production build output
- `test-results/` — Playwright last-run metadata

Approximate source size inspected: about 4,500 lines including tests and i18n JSON.

## 2. Application Initialization

Observed flow:

1. `src/main.tsx` imports `tokens.css` and `globals.css`.
2. `bootstrap()` awaits `initI18n()` before mounting React.
3. `initI18n()` reads `preferencesStore`, chooses the initial language, initializes i18next if needed, and syncs `document.documentElement.lang`.
4. React mounts `<StrictMode><App /></StrictMode>` into `#root`.
5. `src/app/App.tsx` renders `AppProviders` wrapping `RouterProvider`.
6. `AppProviders.tsx` renders:
   - `ErrorBoundary`
   - `MotionConfig reducedMotion="user"`
   - `I18nextProvider`
   - `StorageContext.Provider`
   - route content and `ToastRegion`
7. `AppProviders` starts with an `InMemoryStorageRepository`, then runs `initializeStorage()` in an effect. When IndexedDB opens, it swaps in `IndexedDbStorageRepository` and updates `uiStore.storageStatus`.
8. If IndexedDB is unavailable or fails to open, storage stays in-memory and `storageStatus.mode` becomes `"memory-fallback"`; `AppShell` shows a warning banner.

## 3. Routing and Navigation

### Router

`src/app/router/routes.tsx` uses `createBrowserRouter` with one root route and `AppShell` as the layout.

| Path | Element | Current status |
| :--- | :--- | :--- |
| `/` | Lazy `HomePage` inside `RouteSuspense` | Implemented |
| `/photobooth` | `ModuleShellPage` placeholder | Phase 05 UI missing |
| `/studio` | `ModuleShellPage` placeholder | Not implemented |
| `/frames` | `ModuleShellPage` placeholder | Not implemented |
| `/memories` | `ModuleShellPage` placeholder | Not implemented |
| `/postcards` | `ModuleShellPage` placeholder | Not implemented |
| `/export` | `ModuleShellPage` placeholder | Not implemented |
| `*` | Lazy `NotFoundPage` inside `RouteSuspense` | Implemented |

`RouteSuspense` wraps route content in `ErrorBoundary`, `Suspense` with `LoadingIndicator`, and `PageTransition`.

Current gaps:

- Only Home and NotFound are lazy-loaded.
- No query parameter handling exists for `?frame=`, `?layout=`, `?theme=`, `?template=`, or `?format=`.
- No photobooth route-leave cleanup hook exists because no photobooth page exists.
- No unsaved-draft blocker or route focus-to-heading behavior is implemented.

### AppShell

`src/app/layouts/AppShell.tsx` implements:

- Skip-to-content link (`#main-content`).
- Sticky header with brand link and language switcher.
- Desktop navigation at `≥ 1024px` with six links: Photobooth, Creative Studio, Frames, Postcards, Memories, Export & Share.
- Mobile/tablet bottom navigation at `< 1024px`: Home, Photobooth, Studio, Frames, More.
- More opens a `Modal` drawer with Memories, Postcards, Export & Share.
- Active state via `NavLink`, `aria-current="page"` automatically, active indicator bar on mobile.
- Footer with brand, language switcher, all module links, privacy note.
- Scroll-to-top on every pathname change.
- Storage fallback notice when `storageStatus.mode === "memory-fallback"`.

## 4. Global Providers and Boundaries

- `ErrorBoundary` is a class component using `withTranslation(["errors", "common"])`; it shows a bilingual error state with a button that navigates to `/`.
- `ToastRegion` reads `uiStore.toasts`, auto-dismisses the oldest toast after 4 seconds, and uses `aria-live="polite"`.
- `StorageContext` defaults to a new `InMemoryStorageRepository`; `useStorageRepository()` returns the current repository.
- `MotionConfig reducedMotion="user"` applies globally to Framer Motion.

## 5. Zustand Stores

### `sessionDraftStore`

- `present: CreativeProject | null`
- `past`, `future` snapshots, capped at 25 steps
- `selectedFrameTheme`
- `isDirty`
- Actions: `setProject`, `updateProject`, `setSelectedFrameTheme`, `createEmptyProject`, `undo`, `redo`, `markClean`, `clearDraft`
- In-memory only. No IndexedDB draft auto-save is wired.

### `photoboothStore`

- `permissionState`: `idle | requesting | granted | denied | unavailable | error`
- `selectedLayout`: `PhotoboothLayoutId` (`"1" | "2" | "3" | "4" | "6"`)
- `activeDeviceId`, `mirrorPreview` (default `true`), `countdownSeconds` (`0 | 3 | 5 | 10`, default `3`)
- `isCapturing`, `capturedAssetIds` (slot count follows selected layout)
- Actions: setters, `setCapturedSlot`, `resetSession`
- The store is **not currently connected** to `useCamera` or `usePhotoboothSession`: `permissionState`, `isCapturing`, `activeDeviceId`, `mirrorPreview`, and `countdownSeconds` are not synchronised by the engine.

### `preferencesStore`

- Persisted by Zustand `persist` under `localStorage` key `noelw4ang-preferences`
- Fields: `language`, `hasExplicitLanguageChoice`, `lastExportFormat`, `audioCuesEnabled` (default `false`)
- Default language is `en`; browser language detection is disabled in `APP_CONFIG`.

### `uiStore`

- `toasts`, `isExportModalOpen`, `isMobileMoreOpen`, `storageStatus`
- Toast IDs use `crypto.randomUUID()`
- No ExportModal exists yet; `isExportModalOpen` is unused.

## 6. IndexedDB and StorageRepository

- Database name: `APP_CONFIG.dbName` (`noelw4ang_db`), version 1.
- `src/infrastructure/database/noelDb.ts` opens the database with `idb`.
- Object stores and indexes:
  - `photos` — key `id`; index `by-createdAt`
  - `memories` — key `id`; indexes `by-createdAt`, `by-albumId`
  - `albums` — key `id`; index `by-createdAt`
  - `drafts` — key `id`; index `by-updatedAt`
- `StorageRepository` interface in `src/domain/repositories/storageRepository.ts` covers CRUD for photos, memories, albums, and drafts.
- `IndexedDbStorageRepository` wraps writes and converts quota DOMExceptions into `QuotaExceededStorageError`.
- `InMemoryStorageRepository` provides Map-based fallback with the same interface.
- `initializeStorage()` opens IndexedDB, creates the repository, calls `estimateStorageUsage()`, and falls back to memory on error.
- `estimateStorageUsage()` uses `navigator.storage.estimate()` and compares usage ratio against 0.8 or usage bytes against 250 MB.
- `listMemories(limit = 50)` uses a reverse cursor on `by-createdAt`.
- Gaps: no transaction abstraction, no atomic multi-store save, no orphan photo cleanup, no draft auto-save, no `QuotaService` class, no recovery dialog, no backup/restore.

## 7. Shared UI Components

Implemented in `src/components/ui/`:

- `Button` — variants primary, secondary, tertiary, destructive; sizes md/lg; loading state with `aria-busy`; 44/48px minimum height.
- `IconButton` — ghost/surface/primary; required `label`; 44px square.
- `Container` — max width 1200/1320, responsive padding.
- `Card` — paper surface, optional interactive lift.
- `Surface` — canvas/paper/subtle/stage/midnight tones.
- `Typography` — display, h1, h2, h3, bodyLg, body, caption, micro.
- `LoadingIndicator`, `Skeleton`, `EmptyState`, `ErrorState`.
- `Modal` — `AnimatePresence`, desktop/mobile transition, `Esc`, backdrop close, focus trap for first/last focusable elements, focus restoration, `role="dialog"`, `aria-modal`, `aria-labelledby`.

Shared components in `src/components/shared/`:

- `ErrorBoundary`
- `LanguageSwitcher`
- `MotionPrimitives` (`PageTransition`, `SectionReveal`, `GentleSnowfall`)
- `ToastRegion`

Not yet present: `BottomSheet`, `ConfirmDialog`, `ExportModal`, `PhotoStripPreview`, `FrameThumbnail`, `PolaroidCard`, creative editor components, or dedicated navigation components.

## 8. Design Tokens and Styling

- `src/styles/tokens.css` defines the `--noel-*` variables for colors, fonts, spacing, radii, shadows, opacity, z-index, easing, and durations.
- `tailwind.config.ts` maps semantic color, font, radius, and shadow classes to CSS variables.
- `src/styles/globals.css` sets base canvas, body typography, focus-visible ring, paper surface, and skip link.
- `index.html` loads variable Archivo, Plus Jakarta Sans, and Dancing Script from Google Fonts (all with Vietnamese subsets).

Observed differences from the design docs:

- Tailwind maps `brown.300` to `--noel-color-border-default` and `brown.600` to `--noel-color-text-secondary`; these are semantic aliases, not the raw color tokens.
- Some Home components use hard-coded hex values such as `#E6DBC9` instead of tokens.
- Tokens for transition duration and easing exist in CSS, but Tailwind does not expose them as named utilities.

## 9. i18n

- `src/i18n/index.ts` imports five namespaces for both languages: `common`, `navigation`, `errors`, `home`, `photobooth`.
- Default namespace: `common`.
- Fallback language: `en`.
- `resolveInitialLanguage()` returns saved explicit language, optionally detects `vi` browser language only if `APP_CONFIG.detectBrowserLanguage` is true (currently false), otherwise returns `en`.
- `syncHtmlLang()` sets `<html lang>`.
- `LanguageSwitcher` updates i18next, `<html lang>`, and `preferencesStore`.
- `photobooth.json` exists in `en` and `vi` with permission, status, controls, layouts, progress, review, and accessibility strings.
- `errors.json` includes camera and storage error strings.
- `i18n.test.ts` checks key parity only.

## 10. Existing Photobooth Implementation

The following files exist under `src/features/photobooth/`:

| File | Purpose | Current state |
| :--- | :--- | :--- |
| `domain/camera.types.ts` | Camera status, facing, device info, error codes, recovery actions | Implemented |
| `domain/photobooth.types.ts` | Layout ID, countdown option, session status, captured photo, session shape | Implemented |
| `domain/photobooth.layouts.ts` | Layout specs for 1/2/3/4/6 photos, canvas sizes, padding, gaps, footer, colors | Implemented |
| `hooks/useCamera.ts` | Subscribes to `cameraService`, cleans up on unmount/pagehide/visibility hidden, exposes request/switch/select/stop/report | Implemented |
| `hooks/useCountdown.ts` | 0/3/5/10 second countdown with cancel and promise result | Implemented |
| `hooks/usePhotoboothSession.ts` | Session state, capture slot, remove slot, restart, compose strip, save to storage + session draft | Implemented |
| `services/CameraService.ts` | MediaDevices lifecycle, enumerate, start, switch, stop, devicechange, error mapping | Implemented with lifecycle risks |
| `services/PhotoCaptureService.ts` | Draw video frame to canvas, mirror, encode WebP/JPEG, make thumbnail | Implemented |
| `services/PhotoStripRenderer.ts` | Compose strip canvas with photos, border, footer, brand, date | Implemented |
| `utils/cameraErrors.ts` | Map DOM camera errors to friendly error keys and recovery actions | Implemented |
| `src/hooks/useObjectUrl.ts` | Blob object URL creation/revocation | Implemented, currently unused |

Missing from Phase 05:

- No `PhotoboothPage.tsx`.
- No `components/` folder for permission screen, camera stage, countdown overlay, layout selector, strip progress, review screen, retake controls, or upload fallback.
- No route wiring in `routes.tsx`.
- No `StageLayout` or dark camera stage shell.
- No tests for camera, capture, renderer, countdown, session, or photobooth UI.
- No connection from the photobooth store's permission/device/capture fields to the engine.
- No upload fallback destination because Creative Studio is still a placeholder.

## 11. Camera-Related Services and Utilities

### `CameraService`

- Singleton export `cameraService`.
- Explicit `startCamera()` call only; no automatic permission request.
- Stops existing stream before requesting a new one.
- Uses ideal 1280×960 constraints; prefers `deviceId` or `facingMode` with `"user"` default.
- Enumerates `videoinput` devices after starting.
- Infers facing from device label text; falls back to settings/option/device metadata.
- Listens for `devicechange`; if the active device disappears, stops tracks and sets a disconnected error.
- Switches to the next device when multiple devices and an active ID exist; otherwise toggles `user`/`environment`.
- Maps `DOMException` names to camera error codes.
- `stopAll()` stops all tracks and detaches the devicechange listener.

### `useCamera`

- Subscribes to the singleton snapshot.
- Adds `pagehide` and `visibilitychange` cleanup.
- Stops the camera on unmount.
- Exposes `requestCamera`, `switchCamera`, `selectDevice`, `stopCamera`, `reportPlaybackError`.

### `PhotoCaptureService`

- Requires `video.videoWidth`, `video.videoHeight`, and `readyState >= 2`.
- Draws the frame with optional horizontal mirror.
- Tries WebP first, then JPEG.
- Creates a thumbnail up to 400px long edge.
- Cleans up canvases by zeroing dimensions.

### `PhotoStripRenderer`

- Waits for `document.fonts.ready`.
- Draws paper background, outer border, photo slots with rounded clipping, footer brand, and date stamp.
- Uses fixed layout canvas dimensions.
- Decodes blobs with `createImageBitmap`, or falls back to `<img>` only when `createImageBitmap` is absent.
- Releases `ImageBitmap` objects and zeros the canvas.
- Gaps: `ctx.roundRect` has no fallback; no device-aware export cap; no frame theme overlay; date locale hard-coded to `en-US`; no `OffscreenCanvas`; if `createImageBitmap` rejects, there is no `<img>` fallback.

## 12. Testing Configuration

### Vitest

- `vite.config.ts` configures Vitest with `globals: true`, `environment: "jsdom"`, setup file `src/test/setup.ts`, include `src/**/*.{test,spec}.{ts,tsx}`, `css: true`.
- `src/test/setup.ts` imports `@testing-library/jest-dom/vitest`, `fake-indexeddb/auto`, mocks `IntersectionObserver`, stubs `window.scrollTo`, and calls `cleanup()` after each test.
- Test files:
  - `i18n.test.ts` — key parity across en/vi namespaces
  - `stores.test.ts` — session draft undo/redo, photobooth layout slots, preferences/toast
  - `database.test.ts` — object stores and in-memory fallback
  - `app.test.tsx` — Home sections, navigation/active state, language switch, mobile More modal, 404, accessible Button/IconButton
- No photobooth engine tests exist.

### Playwright

- `playwright.config.ts` uses `testDir: "./e2e"`, base URL `http://127.0.0.1:4173`, webServer command `npm run preview -- --host 127.0.0.1 --port 4173`.
- Projects: `chromium` (Desktop Chrome) and `mobile-chrome` (Pixel 5).
- `e2e/smoke.spec.ts` has 3 tests covering Home language switch/navigation, horizontal overflow at seven widths, and mobile More drawer.
- No WebKit project, no fake camera flags, no camera permission tests, no axe-core checks.

## 13. Configuration Files

- `package.json`:
  - React 18.3.1, TypeScript 5.x, React Router 6, Zustand 5, Framer Motion 11, i18next 24, react-i18next 15, idb 8, lucide-react.
  - Scripts: `dev`, `build`, `preview`, `lint`, `typecheck`, `format`, `format:check`, `test`, `test:watch`, `test:e2e`.
  - **Dependency issue:** `vite` and `globals` are not listed directly in `devDependencies`. `npm ls` shows they resolve transitively (`vite` via `@vitejs/plugin-react`/`vitest`, `globals` via `eslint`). This can break if transitive versions change.
- `tsconfig.json`: strict mode, `noUnusedLocals`, `noUnusedParameters`, `noUncheckedIndexedAccess`, `noEmit`, `@/*` alias, includes `src` and config files.
- `eslint.config.js`: flat config with `@eslint/js`, `typescript-eslint`, react-hooks, react-refresh, eslint-config-prettier; ignores `dist`, `coverage`, `playwright-report`, `test-results`.
- `.prettierrc`: semicolons, double quotes, 2 spaces, trailing commas, print width 100.
- `.prettierignore`: ignores `dist/`, `node_modules/`, `coverage/`, `playwright-report/`, `test-results/`, `docs/`.
- `tailwind.config.ts`: content paths, custom breakpoints, semantic token mappings.
- `vite.config.ts`: React plugin, `@` alias, Vitest config.
- `.gitignore`: standard Node/Vite/test ignores; no git repository is present in the workspace.

## 14. Source Code Audit Summary

The foundation (Phase 03) and core app shell/navigation/Home (Phase 04) are real and runnable. The documented future modules are placeholders. A partial Phase 05 engine exists under `src/features/photobooth/`, including camera lifecycle, countdown, capture, strip rendering, session saving, i18n, and store fields. It is not reachable from the UI, is not tested, and has lifecycle and browser-compatibility risks that must be addressed before Phase 05 can be considered complete.
