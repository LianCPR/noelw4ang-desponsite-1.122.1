# Camera Preview and Controls

## Components

- `src/features/photobooth/components/CameraPreview.tsx`
- `src/features/photobooth/components/CameraControls.tsx`
- `src/features/photobooth/components/CameraStatus.tsx`
- `src/features/photobooth/components/CountdownOverlay.tsx`
- `src/features/photobooth/components/PhotoboothErrorState.tsx`

## Live Preview

`CameraPreview` renders a real `<video>` element bound by `useCamera.videoRef`.

- Container aspect ratio: `4:3`.
- Video uses `object-cover`, so the image is cropped to the frame rather than stretched.
- Front camera mirroring uses the `-scale-x-100` transform on the video. Rear camera preview is not mirrored.
- Attributes set in JSX and hook: `autoPlay`, `playsInline`, `muted`.
- Accessible name: `photobooth:a11y.videoPreview` (“Live camera preview”).
- `data-testid="camera-preview"` is used by responsive E2E checks.

### Loading and Status

- `requesting` and `initializing` show a centered spinner and localized status text over the preview.
- `CameraStatus` shows a status badge in the page header with a colored dot and localized label.
- Status labels: Camera off, Requesting permission, Starting camera, Camera ready, Capturing, Stopping camera, Camera issue, Camera unsupported.

### Error Overlay

If a camera error exists, the preview shows `PhotoboothErrorState` in a dark overlay with retry, optional switch-camera, and upload-fallback actions.

### Countdown and Flash

- When `secondsLeft` is not null, `CountdownOverlay` appears over the preview.
- Flash feedback:
  - normal motion: a short cream overlay (`capture-flash`);
  - reduced motion: a cream border on the preview instead of a full-screen flash.

## Controls

`CameraControls` provides:

- **Camera select**: shown only when multiple cameras are available; otherwise shows a single-camera message.
- **Switch Camera**: triggers `switchCamera()`, disabled when the camera is not active or a capture/countdown is in progress.
- **Mirror: On / Off**: toggles the preview preference. Disabled for rear camera or while busy.
- **Turn Off Camera**: stops the stream and returns to the permission screen.
- **Timer**: `Off`, `3s`, `5s`, `10s` buttons with `aria-pressed`.
- **Capture button (component default)**: label reflects the next photo or retake state. `PhotoboothPage` passes `hideCaptureAction`, so this block (and the Cancel button below) is not rendered on the page; the `ShutterButton` replaces it as the single capture control. The component keeps the button for standalone use and its existing tests.
  - “Capture Photo N of M”
  - “Retake Photo N”
  - “Review Photos” when all slots are filled.
- **Cancel**: shown only while a countdown is active.
- **Start New Session**: shown when photos exist; opens a confirmation dialog.

Controls are disabled while capturing, counting down, or saving where appropriate.

## Viewfinder and Shutter

`CameraPreview` wraps the live `<video>` in a cream paper mat with a thin gold border. Inside the 4:3 frame, four decorative layers sit above the video and below the loading/error/countdown overlays: a soft vignette, a faint film grain (inline SVG noise, `soft-light`), and four gold corner marks. All layers are `aria-hidden` and `pointer-events-none`, and they only affect what is displayed: the captured image is taken from the video frame and does not include them. Their CSS lives in `src/styles/globals.css` inside `@layer components`, so Tailwind utilities (for example the corner border classes) win the cascade.

`ShutterButton` is a round 84px camera-style control placed under the preview. It captures when idle, shows a spinner and is disabled while a photo is being taken, and turns into a stop/cancel control while a countdown runs. Its accessible name is the capture label (for example "Capture Photo 1 of 4") or "Cancel", so existing e2e selectors keep working. Hover/press scaling and the spinner respect `prefers-reduced-motion`.

## Image Sharpness

The stream request, 4:3 crop, encoder quality and strip scale are defined in `src/features/photobooth/domain/photobooth.quality.ts`. `CameraService` asks for 1920×1080 at 30 fps (`ideal`, so lower-capability devices still start), retries once without size hints on `OverconstrainedError`, and best-effort applies continuous focus/exposure/white balance where the track reports support. In Chromium with the synthetic fake camera the stream measured 1920×1080; real devices will vary and continuous focus has not been tested on real hardware.

## Layout Behavior

- The preview is the visual focus in the center column on desktop (`xl` three-column grid).
- On mobile, CSS `order` puts the preview before the layout selector and camera controls.
- Touch targets use at least `44px` minimum height for buttons and timer options.
- The page container uses `overflow-x-clip`; tested viewports show no horizontal overflow.

## Accessibility Notes

- Controls use native `<button>` and `<select>` elements.
- Timer group and camera selector have `aria-label`s.
- Mirror state and timer state use `aria-pressed`.
- The preview video has an accessible label.
- Countdown overlay uses `role="timer"`, `aria-live="assertive"`, `aria-atomic="true"`, and a localized label such as “3 seconds remaining”.
- Error states use `role="alert"`.

## Verification

Component tests in `src/test/photoboothUi.test.tsx` and `src/test/shutterButton.test.tsx` cover video attributes, mirroring class, countdown overlay and cancel, flash, error recovery, camera switching, mirror toggle, stop camera, timer options, capture, cancel, and restart.

E2E tests verify the real fake-camera preview reaches “Camera ready” and remains usable at 390px and at all required widths without horizontal overflow.
