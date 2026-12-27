# Phase 04.1 — Application Shell Audit

## 1. Audit Scope
Inspected Phase 03 implementation (`AppShell.tsx`, `Modal.tsx`, `Button.tsx`, `HomePage.tsx`, `routes.tsx`, `tokens.css`) against Phase 01 specifications (`COMPONENT_LIBRARY.md`, `RESPONSIVE_DESIGN.md`, `INTERACTION_AND_MOTION.md`, `ACCESSIBILITY_SPECIFICATION.md`, `SCREEN_SPECIFICATIONS.md`).

---

## 2. Findings & Gaps Identified

| Area | Phase 03 Baseline | Phase 01 Requirement | Phase 04 Action |
| :--- | :--- | :--- | :--- |
| **Modal Focus & Motion** | `Modal.tsx` handles `Esc` close, but lacks focus trap (`Tab` cycling), focus restoration on close, and Framer Motion enter/exit transitions. | Focus trap, `Esc` close, return focus to trigger, desktop scale-fade / mobile slide-up (`280ms`). | Upgrade `Modal.tsx` with focus restoration, `Tab` trap, and `AnimatePresence` transitions. |
| **Route Transitions** | Routes swap abruptly without subtle cross-fade or reduced-motion choreography. | `250ms` subtle cross-fade + `6px` settle (`100ms` fade under `prefers-reduced-motion`). | Add `PageTransition` wrapper using Framer Motion `useReducedMotion()`. |
| **Footer Language Switcher** | Footer has brand, explore links, and privacy note, but lacks `LanguageSwitcher`. | `SCREEN_SPECIFICATIONS.md` §1 & Phase 04.3.F recommend accessible language switching in footer. | Add `LanguageSwitcher` to footer. |
| **Mobile Navigation Active State** | `AppShell.tsx` mobile bottom nav uses color + font-weight; `More` button has no `aria-expanded`. | Clear `aria-expanded` on drawer trigger; distinct active indicator. | Add `aria-expanded={isMobileMoreOpen}` and active indicator bar on bottom nav. |
| **Home Experience** | `HomePage.tsx` is a minimal placeholder with a 6-card uniform grid. | Rich editorial Hero, varied Creative Entry Points, 6 Featured Frames, Memories intro, Postcard intro. | Rebuild `HomePage.tsx` with modular sections (`HeroSection`, `CreativeEntriesSection`, `FeaturedFramesSection`, `MemoriesIntroSection`, `PostcardIntroSection`). |
| **Route Focus Management** | Route changes do not reset scroll position to top. | `ROUTING_ARCHITECTURE.md`: scroll to top on `MainLayout` route transitions. | Add scroll-to-top on pathname change inside `AppShell`. |
