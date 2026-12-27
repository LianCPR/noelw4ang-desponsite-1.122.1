# Code Quality & Security

- **TypeScript:** `strict: true`, `noUnusedLocals`, `noUnusedParameters`, `noUncheckedIndexedAccess`.
- **ESLint & Prettier:** Flat ESLint v9 config (`typescript-eslint`, `react-hooks`, `react-refresh`, `eslint-config-prettier`) + Prettier formatting.
- **Security & Privacy Guardrails:**
  - Zero secrets, zero external photo upload endpoints, zero automatic camera permission requests.
  - No `dangerouslySetInnerHTML`; text rendered safely via React JSX.
  - **Recommended Static Host CSP:**
    `default-src 'self'; img-src 'self' blob: data:; media-src 'self' blob:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; connect-src 'self';`
