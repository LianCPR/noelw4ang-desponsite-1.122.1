# Phase 04 — Implementation Log

1. Audited Phase 03 `AppShell`, `Modal`, `HomePage`, and `routes.tsx` (`APP_SHELL_AUDIT.md`).
2. Upgraded `Modal.tsx` with `Tab` focus trap, focus restoration, backdrop click close, and `AnimatePresence` transitions.
3. Created `MotionPrimitives.tsx` (`PageTransition`, `SectionReveal`, `GentleSnowfall`) respecting `prefers-reduced-motion`.
4. Refined `AppShell.tsx` with scroll-to-top on route change, active indicator bar on mobile bottom nav, `aria-expanded` on `More` drawer trigger, and footer `LanguageSwitcher`.
5. Built data-driven `HomePage.tsx` + `homeCatalog.ts` and expanded `en/home.json` & `vi/home.json`.
6. Updated `src/test/setup.ts` (`IntersectionObserver` mock), `src/test/app.test.tsx`, and `e2e/smoke.spec.ts`.
7. Executed `typecheck`, `lint`, `format`, `vitest`, `build`, and `playwright test`.
