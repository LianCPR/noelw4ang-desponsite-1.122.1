# Accessibility Validation

## Implemented Accessibility Features

### Semantics and Labels

- Photobooth page uses proper heading levels (`h1`, `h2`, `h3`).
- Controls use native `<button>` and `<select>` elements.
- Icon-only navigation uses `IconButton` with accessible labels.
- Camera select has `aria-label` “Camera device”.
- Timer group has `role="group"` and `aria-label` “Countdown timer”; each option uses `aria-pressed`.
- Layout group has `role="group"` and `aria-label` “Photo strip layout”; each layout uses `aria-pressed`.
- Progress slots use `role="list"` / `role="listitem"` and an accessible list label.
- Review thumbnails have `aria-label` and `aria-current` for the selected photo.
- Preview `<video>` has `aria-label` “Live camera preview”.
- Strip previews have localized alt text.

### Live Feedback and Errors

- `CountdownOverlay` uses `role="timer"`, `aria-live="assertive"`, `aria-atomic="true"`, and a localized remaining-seconds label.
- `PhotoboothErrorState` and inline session errors use `role="alert"`.
- Status badges use `role="status"`.
- Memory fallback warnings use `role="status"`.
- Loading buttons set disabled and busy state through the shared `Button` component.

### Keyboard Support

- All actions are native buttons or select controls and are reachable by keyboard.
- Dialogs use the shared `Modal` with Escape close support.
- Focus-visible utility classes are applied on custom layout and timer buttons, with the project’s global focus styling.

### Reduced Motion

- `useReducedMotion` from Framer Motion is read by `PhotoboothPage`.
- Countdown pulse animation is disabled when reduced motion is preferred.
- Capture flash uses a cream border on the preview instead of a full-screen overlay when reduced motion is preferred.

### Language

All new user-facing strings are present in both English and Vietnamese under the existing namespaces. `src/test/i18n.test.ts` verifies key parity. The existing default-language behavior was not changed.

### Contrast and Visual Design

The implementation uses existing design-system tokens and text/background combinations from the established cream, burgundy, forest, gold, and brown palette. Error, success, and warning surfaces use the existing semantic tokens.

## Automated Checks Performed

- Component tests assert accessible names for key buttons and controls.
- `CountdownOverlay` test checks `role="timer"`, `aria-live="assertive"`, and the accessible label.
- `CameraPreview` test checks the video label and attributes.
- `PhotoReview`, `LayoutSelector`, `CameraControls`, and confirmation dialog tests query elements by accessible role/name.
- E2E tests use accessible role/name selectors for every interaction.
- Viewport overflow checks pass at 375–1440px.
- i18n parity test passes for en/vi.

## Not Performed

- No full automated WCAG/axe audit was run; `@axe-core/playwright` is not part of the project.
- No manual screen-reader session (VoiceOver, NVDA, TalkBack) was performed.
- No measured contrast-ratio audit was run beyond using existing design-system tokens.
- Keyboard operation of every control was not separately scripted; it relies on native controls and existing focus styles.

These items remain recommended follow-up validation before release.
