# Frontend Architecture

## 1. Architectural Overview

The frontend is a **React 18 + TypeScript + Vite** SPA structured around **feature slices**, **design-token-driven UI primitives**, and a strict separation between **UI presentation**, **state orchestration**, **pure domain logic**, and **browser infrastructure**.

---

## 2. Application Entry & Providers

`src/app/App.tsx` wraps the application in a predictable provider stack:
1. **Top-Level Error Boundary:** Catches unrecoverable startup/render errors with a friendly bilingual recovery screen (*"Reload Studio"*).
2. **`MotionConfig reducedMotion="user"`:** Enforces global accessibility motion preferences across Framer Motion.
3. **`I18nextProvider`:** Manages `en`/`vi` translations and synchronizes `<html lang>`.
4. **`RouterProvider` (React Router):** Loads lazy-split route modules inside responsive **AppShell** layouts.
5. **Global Overlays:** `ExportModal`, `ToastContainer` (`aria-live`), and `ConfirmDialog` mounted at root portal level.

---

## 3. Layout Architecture

- **`MainLayout`:** Warm Cream (`#FAF5EC`) canvas, Desktop Top Header (`≥ 1024px`) or Mobile Top Bar + Bottom Nav Bar (`< 1024px`), plus Footer (shown on Home, Frames, Memories; omitted on full-bleed Studio/Photobooth workspaces to maximize canvas/camera space).
- **`StageLayout` (Photobooth Live Mode):** Dark Warm Espresso (`#18120E`) distraction-free stage with compact top bar and thumb-friendly bottom shutter dock.
- **`WorkspaceLayout` (Creative Studio & Postcard Studio):** Fixed-viewport responsive studio—left tool rail + center canvas on Desktop; center canvas + bottom tab bar & slide-up sheet on Mobile.

---

## 4. Design Token Integration

- `src/styles/tokens.css` defines all `--noel-*` CSS custom properties from `DESIGN_TOKENS.md` (`COLOR_SYSTEM.md`, `TYPOGRAPHY_SYSTEM.md`).
- `tailwind.config.ts` maps semantic Tailwind utilities (`bg-cream-100`, `text-brown-900`, `bg-burgundy-600`, `font-display`, `font-sans`) directly to those CSS variables—ensuring a single source of truth.

---

## 5. Error Boundaries, Loading & Empty States

- **Route-Level Error Boundaries:** A crash in Creative Studio or Photobooth never breaks navigation back to Home or Memories.
- **Suspense Fallbacks:** Lazy-loaded routes display Warm Linen (`#F2E9DA`) skeleton shells matching the target layout.
- **Standardized Empty/Error Components:** Reusable `<EmptyState />` and `<ErrorRecovery />` primitives accept bilingual keys and primary/secondary actions.
