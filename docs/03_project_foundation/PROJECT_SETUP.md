# NOELW4ANG — Project Setup

## 1. Overview
Phase 03 establishes the foundational React 18 + TypeScript + Vite application shell for **NOELW4ANG** (*"Make Your Christmas Memories."*), following the Phase 02 Technical Blueprint.

## 2. Installed Core Dependencies
- **UI & Routing:** `react`, `react-dom`, `react-router-dom`, `lucide-react`, `framer-motion`
- **State & Storage:** `zustand`, `idb`
- **Localization:** `i18next`, `react-i18next`
- **Tooling & Testing:** `vite`, `typescript`, `tailwindcss`, `postcss`, `autoprefixer`, `eslint`, `prettier`, `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, `fake-indexeddb`, `@playwright/test`, `@types/node`

## 3. Configuration Files
- `package.json` — Scripts (`dev`, `build`, `preview`, `lint`, `typecheck`, `format`, `format:check`, `test`, `test:watch`, `test:e2e`)
- `tsconfig.json` — Strict TypeScript with `@/*` path alias and `noUncheckedIndexedAccess`
- `vite.config.ts` — Vite + Vitest (`jsdom` environment, `@` alias)
- `tailwind.config.ts` & `postcss.config.js` — Semantic Tailwind tokens mapped to `--noel-*` CSS variables
- `eslint.config.js`, `.prettierrc`, `.prettierignore`, `playwright.config.ts`, `index.html`, `.gitignore`
