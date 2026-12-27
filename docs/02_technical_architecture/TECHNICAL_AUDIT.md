# Phase 02.1 — Technical Audit (Complete)

## 1. Audit Scope & Authority Hierarchy

This audit inspects all available documentation across:
- **Phase 00 (`docs/00_product_foundation/`):** All 12 documents present and verified.
- **Phase 01 (`docs/01_ui_ux_design/`):** All 16 documents present and verified.
- **Phase 02 (`docs/02_technical_architecture/`):** Existing `TECHNICAL_AUDIT.md` and `TECHNICAL_DECISION_LOG.md` updated and expanded here.

**Authority Hierarchy:**
1. Explicitly approved user decisions.
2. Phase 00 Product Foundation.
3. Phase 01 UI/UX Design System.
4. Approved Phase 02 technical decisions.
5. New technical recommendations (`PROPOSED` until approved).

---

## 2. Unresolved Conflicts & Open Decisions Analysis

Every unresolved conflict and open question is analyzed below without silently overwriting Phase 00/01 decisions.

### `AUDIT-01` — Brand Identity (`NOELW4ANG` vs. `CHRISTMAS WONDERLAND`)
- **Problem:** Phase 00 & 01 mandate `NOELW4ANG` (never translated/altered). The Phase 02 direction refers to `CHRISTMAS WONDERLAND`.
- **Options:**
  - *Option A:* Retain `NOELW4ANG` as official brand name (per Phase 00/01 authority).
  - *Option B:* Replace `NOELW4ANG` with `CHRISTMAS WONDERLAND`.
- **Trade-offs:** Changing the brand impacts `<title>`, PWA manifest, package name, wordmark, and all i18n keys. Keeping `NOELW4ANG` preserves Phase 00/01 consistency and avoids rework.
- **Recommendation (`PROPOSED`):** **Option A — Retain `NOELW4ANG`** as the official brand name; use *"Christmas Wonderland"* only as an optional descriptive subtitle if desired. **Requires Owner Approval.**
- **Provisional Assumption:** Architecture uses a centralized `APP_BRAND` config constant (`NOELW4ANG`) so renaming later is a single-point change.

### `AUDIT-02` — Module & Navigation Structure (`Export & Share` vs. `Gallery`)
- **Problem:** Phase 00/01 define 7 modules: Home, Photobooth, Creative Studio, Frames Gallery (`/frames`), Christmas Memories (`/memories`), Postcard Studio (`/postcards`), and **Export & Share** (`/export` modal + route). Phase 02 lists **Frames** and **Gallery** as the 7th module.
- **Options:**
  - *Option A:* **Frames** (`/frames`) = curated frame templates; **Memories** (`/memories`) = user's personal saved collection/albums/scrapbooks; **Export & Share** = contextual modal/drawer everywhere + `/export` fallback route.
  - *Option B:* Add a dedicated **Gallery** (`/gallery`) route as a curated showcase/inspiration gallery or user photo wall, while keeping Export & Share contextual.
- **Trade-offs:** Having both `/memories` and `/gallery` for user photos creates duplicate mental models. Making Export & Share contextual removes an unnecessary navigation hop, while an optional `/gallery` showcase can sit cleanly if needed.
- **Recommendation (`PROPOSED`):** **Option A** as MVP baseline (Frames = templates, Memories = personal collection/albums/scrapbooks, Export & Share = contextual modal + `/export` route), with **Gallery** (`/gallery`) modeled as an optional `P1` curated/showcase view or alias to Memories' Grid view if owner prefers 7 top-level pages. **Requires Owner Approval.**

### `AUDIT-03` — Free Collage Scope
- **Problem:** Phase 02 introduces *"Photo strips and free collages"*, whereas Phase 00/01 defined 1, 2, 3, 4, and 6-photo strips (`P0`) and layout editing (`P1`).
- **Options:**
  - *Option A:* Defer Free Collage (arbitrary multi-photo canvas placement) to **P1**.
  - *Option B:* Include Free Collage in **P0 MVP**.
- **Trade-offs:** Free Collage requires multi-image drag/z-order/rotation/masking on the Studio canvas, significantly increasing `P0` testing and mobile touch complexity. Strip templates (`1, 2, 3, 4, 6`) cover 95% of photobooth/studio needs cleanly.
- **Recommendation (`PROPOSED`):** **Option A — Defer Free Collage to `P1`** (designing the Creative Studio document model to support arbitrary photo layers cleanly so `P1` requires no rewrite). **Requires Owner Approval.**

### `AUDIT-04` — Export Constraints & Device Limits
- **Problem:** High-res PNG/JPEG exports on mobile Safari can exceed Canvas backing-store limits if uncapped.
- **Options:**
  - *Option A:* Unbounded native resolution export.
  - *Option B:* Device-aware bounded export (e.g., Desktop max `2400px` long edge / `2x`–`3x`, Mobile max `1800px`–`2048px` long edge with automatic fallback downscale on memory pressure).
- **Recommendation (`PROPOSED`):** **Option B — Device-aware bounded export** (`PNG` lossless + `JPEG` quality `0.92`, max `2400px` desktop / `1920px` mobile long edge).

### `OPEN-01` — Browser Language Detection
- **Problem:** `REQ-I18N-01` specifies English default; `I18N_STRATEGY.md` leaves optional initial `vi` browser detection open.
- **Recommendation (`PROPOSED`):** Default to `en` on first visit; if `navigator.language` starts with `vi` and no saved preference exists, optionally auto-select `vi` (or keep `en` default with 1-tap `EN|VI` switcher). Manual selection always persists in `localStorage` and overrides browser detection. **Requires Owner Approval** for auto-detect vs. strict `en` default.

### `OPEN-02` — Storage Warnings & Quota Behavior
- **Problem:** Browsers enforce varying IndexedDB quotas (e.g., Safari ~1GB or tighter under low disk; Private Mode severely restricted).
- **Recommendation (`PROPOSED`):** Use `navigator.storage.estimate()` where available; show subtle usage indicator in Memories; trigger amber warning at **80% estimated usage** or **≥ 50 saved high-res items**; handle `QuotaExceededError` gracefully with download-and-prune recovery UI.

### `OPEN-03` — Postcard Aspect Ratios
- **Recommendation (`PROPOSED`):** Support **`4:6` Portrait** and **`6:4` Landscape** in **P0 MVP**; defer **`1:1` Square** to **P1**. **Requires Owner Approval.**

### `OPEN-04` — Print-Ready Export
- **Recommendation (`PROPOSED`):** Defer dedicated print-ready export (300 DPI metadata, bleed/safe-area guides, client-side PDF generation) to **P2** to avoid overcomplicating MVP. **Requires Owner Approval.**

### `OPEN-05` — Optional Audio Cues
- **Recommendation (`PROPOSED`):** Include optional Web Audio / lightweight audio cues for countdown & shutter in **P1**, **muted/off by default**, respecting `prefers-reduced-motion` / sensory settings. **Requires Owner Approval.**

---

## 3. Technology Stack Evaluation

| Dependency | Purpose | Why Needed | Main Alternatives | Advantages | Limitations | MVP Required? |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **React 18+ & TypeScript** | UI library & type safety | Component model + strict types for complex Canvas/IndexedDB/i18n schemas | Vue, Svelte, Vanilla TS | Rich ecosystem, strong tooling, solo-dev maintainable | Bundle baseline (~45KB gz) | **Yes (P0)** |
| **Vite** | Build tool & dev server | Instant HMR, clean code splitting, static SPA output | Next.js (overkill without SSR/backend), Parcel | Zero-config TS/React, fast builds | Client-side only (fits constraint) | **Yes (P0)** |
| **Tailwind CSS** | Utility styling | Maps 1:1 to `--noel-*` CSS variables & responsive breakpoints | CSS Modules, Styled Components | Zero runtime CSS-in-JS cost, fast responsive iteration | Class verbosity (mitigated via UI primitives) | **Yes (P0)** |
| **Framer Motion** | Declarative animations | Smooth drawers, modals, countdowns, `MotionConfig reducedMotion="user"` | CSS transitions + WAAPI | Built-in `AnimatePresence`, gesture sheets, a11y reduced-motion | ~35KB gz; must restrict to `transform`/`opacity` | **Yes (P0)** |
| **React Router** | Client-side routing | 7 shallow routes, route-level lazy loading, `useBlocker` for unsaved drafts | TanStack Router | Mature, simple, handles modal/query routing cleanly | Extra care for unsaved state guards | **Yes (P0)** |
| **Zustand** | Global client state | Shared active creative draft across Photobooth, Studio, Postcards | Redux Toolkit, React Context | Minimal boilerplate, fine-grained selectors (no canvas re-renders) | Manual discipline for slice boundaries | **Yes (P0)** |
| **MediaDevices / MediaStream** | Native browser camera | Live preview, `enumerateDevices` camera switch, frame capture | Third-party webcam wrappers | Zero dependency, full lifecycle & cleanup control | iOS Safari quirks (`playsInline`, orientation) | **Yes (P0)** |
| **Canvas 2D (+ OffscreenCanvas)** | Image processing & export | Composite frames, filters, stickers, Vietnamese text, PNG/JPEG export | WebGL/PixiJS (overkill), DOM-to-image (unreliable) | Deterministic pixel output, zero external runtime deps | Memory limits on mobile Safari; `ctx.filter` quirks | **Yes (P0)** |
| **IndexedDB + `idb`** | Local-first binary & metadata DB | Store high-res photo blobs & memories beyond 5MB `localStorage` cap | Dexie.js, raw IndexedDB | `idb` is ~1.2KB gz, Promise-based, full TS types | Quota varies by browser; restricted in Private Mode | **Yes (P0)** |
| **i18next + react-i18next** | Bilingual `en`/`vi` system | Namespace lazy-loading, interpolation, language persistence | FormatJS / Lingui | Industry standard, easy parity testing | Key management discipline required | **Yes (P0)** |
| **Vitest + RTL** | Unit & component tests | Fast test runner for domain math, stores, storage, i18n key parity | Jest | Native Vite config sharing, fast execution | Does not test real browser camera/canvas | **Yes (P0)** |
| **Playwright** | E2E & responsive tests | Verifies Desktop/Mobile viewports, mocked camera, IndexedDB, exports | Cypress | Multi-browser (Chromium + WebKit), mobile emulation | Slower CI runs; camera must be mocked | **Yes (P0)** |
