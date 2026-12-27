# Internationalization Setup

- **Library:** `i18next` + `react-i18next` configured in `src/i18n/index.ts`.
- **Namespaces:** `common`, `navigation`, `errors`, `home` under `src/i18n/locales/en/` and `src/i18n/locales/vi/`.
- **Key Convention:** `<namespace>:<section>.<key>` (e.g., `common:actions.getStarted`, `home:heroTitle`).
- **Behavior:**
  - Default language is `en` (`APP_CONFIG.defaultLanguage`).
  - `APP_CONFIG.detectBrowserLanguage` is `false` provisionally (`OPEN-01`) and configurable in one place without modifying runtime logic.
  - `LanguageSwitcher` updates `i18next`, `document.documentElement.lang`, and `preferencesStore` in place without page reload.
  - Automated Vitest parity test (`src/test/i18n.test.ts`) enforces 1:1 key parity between `en` and `vi`.
