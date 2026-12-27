# Responsive Camera Experience

## Layout Strategy

`PhotoboothPage` uses:

- a single-column flow on mobile;
- a two-column review layout from `lg`;
- an `xl` three-column capture layout:
  - left: layout selector and camera controls;
  - center: live preview;
  - right: capture progress.

On mobile, CSS ordering places the live preview first, followed by layout selection, camera controls, and capture progress. The preview stays the main focus.

## Breakpoints and Viewports

E2E tests check horizontal overflow at:

- 375px
- 390px
- 430px
- 768px
- 1024px
- 1280px
- 1440px

Both the permission screen and the live capture stage are checked at every width. Mobile review is also exercised in the 390px viewport.

`AppShell` provides bottom padding (`pb-20`) on mobile and respects `env(safe-area-inset-bottom)` on the fixed bottom navigation. The Photobooth container uses `overflow-x-clip`.

## Touch Targets

- Primary buttons use `min-h-[44px]` or `min-h-[56px]`.
- Timer options use `min-h-[44px]`.
- Layout options use `min-h-[52px]`.
- Icon navigation buttons use the shared `IconButton` component.
- Camera select uses `min-h-[44px]`.

## Screenshots

Captured in Chromium with the fake camera device, 1280×900 desktop and 390×844 mobile:

| Screen | Desktop | Mobile |
| --- | --- | --- |
| Permission / welcome | [01-permission-desktop.png](screenshots/01-permission-desktop.png) | [05-permission-mobile.png](screenshots/05-permission-mobile.png) |
| Capture stage | [02-capture-desktop.png](screenshots/02-capture-desktop.png) | [06-capture-mobile.png](screenshots/06-capture-mobile.png) |
| Review + composed strip | [03-review-desktop.png](screenshots/03-review-desktop.png) | [07-review-mobile.png](screenshots/07-review-mobile.png) |
| Save confirmation | [04-save-confirmation-desktop.png](screenshots/04-save-confirmation-desktop.png) | — |

Note: these are full-page captures. Fixed mobile navigation and header elements repeat or overlap in the stitched full-page image; this is a screenshot capture artifact, not a viewport layout failure. The viewport overflow checks pass at every tested width.

## Observed Results

- Desktop capture stage shows the preview, controls, layouts, and progress without overlap.
- Mobile capture stage shows preview first, then layouts, camera controls, and progress.
- Mobile review shows the selected photo, navigation, actions, and strip preview.
- No horizontal overflow was detected at any required width in E2E.
- Real-device mobile browser testing (iOS Safari, Android Chrome) was not performed in this environment.
