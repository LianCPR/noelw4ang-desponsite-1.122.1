# Testing Strategy

## 1. Testing Pyramid & Tooling

| Layer | Tools | Scope & Responsibilities |
| :--- | :--- | :--- |
| **Unit Tests** | **Vitest** | Domain geometry (`strip-2/3/4/6`, crop math), `EditorHistory` undo/redo, file validation, filter math, **1:1 `en`/`vi` translation key parity** |
| **Component & Store Tests** | **Vitest + React Testing Library** | UI primitives (`Button`, `Modal`, `LanguageSwitcher`), Zustand stores (`sessionDraftStore`, `photoboothStore`), IndexedDB repository (with `fake-indexeddb`) |
| **End-to-End (E2E) Tests** | **Playwright** | Full cross-module user journeys across Desktop (`1280×800`) and Mobile (`390×844`) viewports, Chromium + WebKit |

---

## 2. Automated vs. Manual Testing Matrix

### Automated (CI Gate)
- **i18n Parity Check:** Automated test verifying every key in `src/i18n/locales/en/*.json` exists in `vi/*.json` with non-empty values and preserved interpolation placeholders.
- **Mocked Camera Flows:** Playwright tests using Chromium `--use-fake-device-for-media-stream` + `--use-fake-ui-for-media-stream` (and permission-denied overrides) to verify countdown, 4-strip capture, retake, and fallback to upload.
- **Canvas & Export Verification:** Playwright assertions that Export produces valid non-empty PNG/JPEG blobs and triggers download without console errors.
- **Storage & Persistence:** Verify saving to IndexedDB Memories, reloading page, and verifying memories + language preference persist.
- **Accessibility Checks:** Automated `axe-core` scan via Playwright on all 7 routes in both `en` and `vi`.

### Manual QA (Device Matrix Before Release)
- **Real Mobile Hardware:** Physical iOS Safari (iPhone) and Android Chrome testing for real front/rear camera switching, orientation changes, iOS `playsInline` video behavior, and native share sheet (`navigator.share`).
- **Vietnamese Typography Visual Audit:** Manual inspection of diacritics across all headings, buttons, and exported Canvas images.
- **Screen Reader Walkthrough:** VoiceOver (macOS/iOS) and NVDA (Windows) spot checks on Photobooth countdown and Studio controls.
