# Testing Infrastructure

- **Unit & Component Tests:** Vitest + React Testing Library + `jsdom` + `fake-indexeddb`.
  - `src/test/i18n.test.ts`: Enforces 1:1 `en`/`vi` translation key parity.
  - `src/test/stores.test.ts`: Verifies `sessionDraftStore` undo/redo, `photoboothStore` layout slots, `preferencesStore`, and `uiStore`.
  - `src/test/database.test.ts`: Verifies `noelw4ang_db` object stores and `InMemoryStorageRepository` fallback when `indexedDB` is unavailable.
  - `src/test/app.test.tsx`: Verifies Home rendering, `en` ↔ `vi` switching + `<html lang>`, 404 route, and `Button`/`IconButton` accessibility.
- **E2E Tests:** Playwright (`playwright.config.ts`, `e2e/smoke.spec.ts`) configured for Desktop Chrome and Mobile Chrome (`Pixel 5`).
