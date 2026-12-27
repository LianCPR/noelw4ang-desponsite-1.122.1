# Routing Foundation

- **File:** `src/app/router/routes.tsx`
- **Routes Implemented:** `/` (Home), `/photobooth`, `/studio`, `/frames`, `/memories`, `/postcards`, `/export`, and `*` (NotFoundPage).
- **Capabilities:**
  - Lazy-loaded `HomePage` and `NotFoundPage` via `React.lazy()` + `Suspense` (`LoadingIndicator`).
  - Route-level `ErrorBoundary` wrapping every route.
  - Shared `AppShell` layout with semantic `<header>`, `<nav>`, `<main id="main-content">`, and `<footer>`.
  - Temporary `ModuleShellPage` placeholders for modules scheduled in Phases 05–10.
