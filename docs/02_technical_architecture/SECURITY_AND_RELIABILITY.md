# Security & Reliability Engineering

## 1. Input & File Validation

- **Image Upload Allowlist:** Validate both file extension and MIME type (`image/jpeg`, `image/png`, `image/webp`) and enforce a reasonable file size ceiling (e.g., `25MB` per upload) before decoding.
- **Safe Image Decoding:** Decode uploaded images via `createImageBitmap` / `<img>` onto Canvas; **never** render user-supplied SVG files as active DOM/HTML (preventing embedded script XSS inside `.svg` uploads).
- **Text Input Sanitization:** User captions, postcard messages, and album names are rendered strictly via React's auto-escaped JSX text nodes and Canvas `fillText()`—never via `dangerouslySetInnerHTML`.

---

## 2. Content Security Policy (CSP) & Dependency Hygiene

- **Recommended CSP Headers (Static Host):**
  - `default-src 'self'`
  - `img-src 'self' blob: data:` *(required for Object URLs and Canvas exports)*
  - `media-src 'self' blob:`
  - `style-src 'self' 'unsafe-inline'` *(or nonce/hash per Vite build)*
  - `connect-src 'self'` *(zero external API/upload endpoints)*
- **Minimal Dependencies:** Lean dependency tree (`react`, `react-router-dom`, `zustand`, `framer-motion`, `i18next`, `idb`) reduces supply-chain attack surface.

---

## 3. Reliability, Feature Detection & Safe Fallbacks

- **Feature Detection:** Explicitly check `navigator.mediaDevices?.getUserMedia`, `window.indexedDB`, and `navigator.canShare` before invoking; never assume availability.
- **Graceful Degradation:**
  - Camera blocked/missing → Upload Photos fallback.
  - IndexedDB unavailable (strict Private Mode) → In-memory session fallback + Download reminder.
  - `OffscreenCanvas` unsupported → Main-thread off-DOM `<canvas>` fallback.
- **Error Boundaries & Local Diagnostics:** Route-level Error Boundaries catch unexpected UI exceptions and offer a safe *"Return Home"* / *"Reload"* recovery without wiping IndexedDB memories.
