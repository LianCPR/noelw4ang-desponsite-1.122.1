> **OBSOLETE: this describes the project before Phase 05 was finished.** See `docs/08_release/`.

# Project Overview

## 1. Identity

| Item | Current repository / documentation | Owner brief |
| :--- | :--- | :--- |
| Project name | **NOELW4ANG** (used in code, docs, package, database, and i18n) | **CHRISTMAS WONDERLAND** |
| Tagline | "Make Your Christmas Memories." | "A little place for your Christmas memories." |
| Package name | `noelw4ang` | — |
| Database name | `noelw4ang_db` | — |

The brand difference is **AUDIT-01** and is pending owner approval. This onboarding does not resolve it. Current code continues to use `NOELW4ANG` through `APP_CONFIG.brandName`, `index.html`, i18n, and storage keys.

## 2. Product Vision

The product is a client-side, local-first Christmas creative web application. It combines:

- Vintage Photobooth
- Christmas Photo Studio (Creative Studio)
- Christmas Frames (Frames Gallery)
- Christmas Memories
- Christmas Postcards (Postcard Studio)
- Export & Sharing

The product is intended to be one connected creative studio, not a landing page or a simple webcam app. Users move creations between modules, keep photos on their own device, and use the app without an account.

## 3. Five Product Pillars

1. **Capture** — live camera or photo upload.
2. **Create** — non-destructive editing and composition.
3. **Customize** — frames, filters, stickers, text, backgrounds, layouts.
4. **Preserve** — local Christmas Memories with captions and deletion controls.
5. **Share** — PNG/JPEG export, download, and optional native share.

## 4. Confirmed Product Scope

- **Platform:** responsive web application for desktop, laptop, tablet, and mobile.
- **Languages:** English (`en`) as default and Vietnamese (`vi`) with full bilingual parity.
- **Access:** no forced account, login, or email collection.
- **Privacy:** photos remain local by default; camera permission is explicit; camera streams must stop when the user leaves the capture experience.
- **Storage:** IndexedDB (`idb`) for photos, memories, albums, and drafts; small preferences in `localStorage`; in-memory fallback when IndexedDB is unavailable.
- **Modules:** Home, Photobooth, Creative Studio, Frames Gallery, Christmas Memories, Postcard Studio, Export & Share.
- **Photobooth formats:** single photo and 2-, 3-, 4-, and 6-photo strips.
- **Frame themes:** Classic Christmas, Vintage Film, Snowy Dream, Cozy Winter, Pink Christmas, Midnight Christmas.
- **Export:** PNG and JPEG, direct download; native sharing is P1.

## 5. Product Principles

From Phase 00 documentation:

- Easy to understand within three seconds.
- Fast path from landing to first capture or creation.
- Warm Cozy Christmas visual direction with restrained decoration.
- Mobile is a first-class experience, not a compressed desktop layout.
- Minimal unnecessary steps; hand off work between modules.
- Consistent navigation and bilingual controls.
- Accessible controls, keyboard operation, visible focus, reduced motion.
- Clear camera permission explanation before the browser prompt.
- Friendly error and empty states with a recovery action.
- No forced account registration.
- User photos never leave the device without explicit action.

## 6. Priority Summary

| Priority | Meaning | Examples |
| :--- | :--- | :--- |
| P0 | Required for first functional release | Home, Photobooth 1/2/3/4/6, Creative Studio core, 6 frame themes, local Memories, Postcard Studio core, PNG/JPEG export, bilingual UI, privacy |
| P1 | Important after P0 is stable | Background/layout editing, undo/redo, scrapbook/albums, postcard stamps/presets, native share, audio cues muted by default |
| P2 | Future | Local backup bundle, print-ready export, animated recap, opt-in sharing links |

## 7. Phase History

| Phase | Name | Documented status | Actual audit finding |
| :--- | :--- | :--- | :--- |
| 00 | Product Foundation | Complete (12 docs) | Documents present |
| 01 | UI/UX Design System | Complete (16 docs) | Documents present |
| 02 | Technical Architecture | Complete (33 docs) | Documents present; several proposed decisions remain unapproved |
| 03 | Project Foundation & Infrastructure | Complete | Foundation code, stores, database, i18n, UI primitives, tests present |
| 04 | Core Application & Navigation | Complete | Shell, navigation, Home, motion, accessibility present; tests pass |
| 05 | Camera Engine & Vintage Photobooth | Not started | **Partial engine scaffold exists in source, but no UI, no route wiring, and no tests** |
| 06–12 | Studio, Frames, Memories, Postcards, Export, polish, release | Not started | Placeholder shells only |

## 8. Current User-Visible State

- `/` shows the full Phase 04 Home experience.
- `/photobooth`, `/studio`, `/frames`, `/memories`, `/postcards`, and `/export` show the `ModuleShellPage` placeholder with a "coming soon" message.
- The language switcher works in English and Vietnamese.
- IndexedDB storage initializes, with an in-memory fallback and a visible fallback notice.
- No camera permission is requested at startup.
- No photobooth capture UI is reachable yet.

## 9. Onboarding Scope

This onboarding is documentation-only. It did not implement Phase 05, change source code, install packages, delete files, rename files, or change product decisions. Validation commands were run and are recorded in `CURRENT_IMPLEMENTATION_STATUS.md`. The production build regenerated `dist/`.

## 10. Primary Documentation Index

- Phase 00: `docs/00_product_foundation/`
- Phase 01: `docs/01_ui_ux_design/`
- Phase 02: `docs/02_technical_architecture/`
- Phase 03: `docs/03_project_foundation/`
- Phase 04: `docs/04_core_application/`
- Existing Phase 05 audit: `docs/05_camera_photobooth/ARCHITECTURE_AUDIT.md`
- This onboarding: `docs/project_onboarding/`
