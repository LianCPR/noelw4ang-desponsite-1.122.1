# NOELW4ANG

> **"Make Your Christmas Memories."**

A responsive, bilingual (`en` / `vi`), local-first Christmas interactive photobooth, creative studio, and memory keepsake web application.

## Technology Stack

- **Frontend:** React 18, TypeScript (strict), Vite
- **Styling & Motion:** Tailwind CSS + CSS Custom Properties (`--noel-*`), Framer Motion
- **Routing & State:** React Router, Zustand
- **Storage & i18n:** IndexedDB (`idb`) with in-memory fallback, `i18next` + `react-i18next`
- **Testing & Quality:** Vitest, React Testing Library, Playwright, ESLint, Prettier

## Requirements

- Node.js 20+ (tested on `v22.23.2`)
- npm 10+

## Getting Started

```bash
npm install
npm run dev
```

## Available Scripts

- `npm run dev` — Start Vite development server
- `npm run build` — Typecheck and build production bundle (`dist/`)
- `npm run preview` — Preview production build locally
- `npm run typecheck` — Run `tsc --noEmit`
- `npm run lint` — Run ESLint
- `npm run format` / `npm run format:check` — Format or verify formatting with Prettier
- `npm run test` / `npm run test:watch` — Run Vitest unit/component tests
- `npm run test:e2e` — Run Playwright end-to-end tests

## Project Structure

See [FOLDER_STRUCTURE.md](docs/03_project_foundation/FOLDER_STRUCTURE.md) and the full architecture documentation:

- [Phase 00 — Product Foundation](docs/00_product_foundation/PRODUCT_FOUNDATION_SUMMARY.md)
- [Phase 01 — UI/UX Design & IA](docs/01_ui_ux_design/PHASE_01_SUMMARY.md)
- [Phase 02 — Technical Architecture](docs/02_technical_architecture/TECHNICAL_BLUEPRINT.md)
- [Phase 03 — Project Foundation](docs/03_project_foundation/PHASE_03_SUMMARY.md)
- [Phase 04 — Core Application](docs/04_core_application/PHASE_04_SUMMARY.md)
- [Phase 05 — Camera Engine & Vintage Photobooth](docs/05_camera_photobooth/PHASE_05_SUMMARY.md)
- [Phase 06 — Memories & Scrapbook](docs/06_memories_postcards/PHASE_06_STATUS.md)
- [Phase 07 — Export & Sharing](docs/07_export_sharing/PHASE_07_SUMMARY.md)
- [Release notes, testing report, known limitations](docs/08_release/PRODUCT_AND_ARCHITECTURE.md)

## Setup and verification

```bash
npm ci
npm run dev          # development server (camera needs localhost or HTTPS)
npm run typecheck && npm run lint && npm run format:check && npm run test && npm run build
npx playwright install chromium && npm run test:e2e
```
