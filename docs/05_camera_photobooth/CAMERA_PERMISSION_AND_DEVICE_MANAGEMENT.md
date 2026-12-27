# Camera Permission and Device Management

## User Flow

1. `/photobooth` opens with camera `idle`.
2. `CameraPermissionScreen` explains local privacy and shows **Enable Camera** and **Upload Photos Instead**.
3. No permission prompt appears until the user clicks **Enable Camera**.
4. While `getUserMedia` is pending, the screen shows a loading button labelled “Requesting camera access…”.
5. After permission is granted, the app waits for video readiness and shows the capture stage with “Camera ready”.
6. If the user stops the camera, the permission screen returns. Session photos remain in the store.

## Permission States in the Store

`photoboothStore.permissionState`:

`idle | requesting | granted | denied | unavailable | error`

`PhotoboothPage` derives this from `CameraService.status` and `error.code`:

- `requesting` / `initializing` → `requesting`
- `ready` / `capturing` → `granted`
- `unsupported` → `unavailable`
- `error` + `NOT_ALLOWED` → `denied`
- `error` + `NOT_FOUND` / `UNSUPPORTED` → `unavailable`
- other errors → `error`
- `idle` → `idle`

## Error and Recovery Screens

`PhotoboothErrorState` renders an alert with:

- title from `errors:camera.title`;
- localized message from `error.messageKey`;
- **Try Again** when retry is allowed;
- **Switch Camera** when the recovery action is `switch_camera` and the handler is provided;
- **Upload Photos Instead** as a local fallback route.

`CameraPermissionScreen` also handles the unsupported browser case by showing the `UNSUPPORTED` error without requiring a click.

## Device Discovery

- `CameraService.enumerateCameras()` calls `navigator.mediaDevices.enumerateDevices()` and keeps only `videoinput`.
- Before permission, labels may be empty. The service falls back to `Camera 1`, `Camera 2`, etc.
- Labels are available after permission on browsers that expose them.
- `CameraControls` renders a `<select>` only when more than one camera exists. With one camera it shows a short message.
- The device selector is disabled while capturing or counting down.

## Switching and Mirroring

- **Switch Camera** calls `switchCamera()`:
  - with multiple devices, it selects the next enumerated device and calls `startCamera({ deviceId })`;
  - with one device, it requests the opposite `facingMode`.
- The previous stream is stopped before the new stream becomes active.
- The active device and facing update from track settings.
- **Mirror** is a display preference stored in `photoboothStore.mirrorPreview`.
  - Front camera mirrors the live preview by default.
  - Rear camera is never mirrored in the preview, and the mirror toggle is disabled with an explanatory title.
  - Captured frames apply the effective mirror value at capture time.
- No hardware flash or torch control is exposed. The UI does not pretend a software control can activate physical flash when the browser does not expose that capability.

## Permission Denial and Unsupported Cases

- `NotAllowedError` / `PermissionDeniedError` → `NOT_ALLOWED`, recovery `upload_fallback`.
- `NotFoundError` / `DevicesNotFoundError` → `NOT_FOUND`, recovery `upload_fallback`.
- `NotReadableError` / `TrackStartError` → `NOT_READABLE`, recovery `retry`.
- `OverconstrainedError` → `OVERCONSTRAINED`, recovery `switch_camera`.
- `NotSupportedError` → `UNSUPPORTED`, recovery `upload_fallback`.
- Missing `navigator.mediaDevices` → `unsupported` status and `UNSUPPORTED` error.

## Tests

- Component tests in `src/test/photoboothUi.test.tsx` verify that no action fires before clicking Enable, that error recovery buttons call their handlers, and that the single-camera message appears.
- E2E tests in `e2e/photobooth.spec.ts` verify:
  - no automatic `getUserMedia` call on load;
  - exactly one call after clicking Enable Camera;
  - permission denial shows the alert and recovery actions;
  - missing `navigator.mediaDevices` shows the unsupported state.

The E2E suite uses Chromium’s fake media device. Real device permission prompts on iOS Safari and Android Chrome were not tested in this environment.
