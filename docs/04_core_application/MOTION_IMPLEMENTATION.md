# Phase 04.6 — Motion Implementation

Implemented in `src/components/shared/MotionPrimitives.tsx` and `src/components/ui/Modal.tsx`, wrapped by global `<MotionConfig reducedMotion="user">`:
- **PageTransition:** `250ms` cross-fade + `6px` vertical settle (`cubic-bezier(0.22, 1, 0.36, 1)`); `100ms` fade-only under `prefers-reduced-motion`.
- **SectionReveal:** Subtle scroll entrance (`whileInView`, `once: true`), bypassed cleanly when reduced motion is preferred.
- **Modal Transitions:** `260ms` desktop scale-fade / mobile slide-up with `AnimatePresence`.
- **GentleSnowfall:** 8 low-opacity Champagne Gold particles (`pointer-events: none`) strictly on Home hero, completely disabled when `prefers-reduced-motion` is active.
