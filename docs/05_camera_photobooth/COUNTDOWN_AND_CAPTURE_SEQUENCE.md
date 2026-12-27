# Countdown and Capture Sequence

## Files

- `src/features/photobooth/hooks/useCountdown.ts`
- `src/features/photobooth/components/CountdownOverlay.tsx`
- `src/features/photobooth/PhotoboothPage.tsx`

## Countdown Options

`CountdownOption = 0 | 3 | 5 | 10`.

Stored in `photoboothStore.countdownSeconds`, default `3`.

`CameraControls` renders four buttons: Off, 3s, 5s, 10s. The timer controls are disabled while capturing or counting down.

## Hook Behavior

`useCountdown()` returns `secondsLeft`, `isCountingDown`, `startCountdown(duration)`, and `cancelCountdown()`.

- `duration === 0`: resolves `true` immediately and leaves `secondsLeft` null.
- Positive duration: sets `secondsLeft` to the full duration and starts a 1-second interval.
- Each tick decrements the remaining value. At zero, the interval is cleared, `secondsLeft` becomes null, and the promise resolves `true`.
- Starting a new countdown cancels the previous one first; the older promise resolves `false`.
- `cancelCountdown()` clears the interval, clears `secondsLeft`, and resolves the pending promise with `false`.
- On unmount, the interval is cleared and any pending promise resolves `false`.

## Overlay

`CountdownOverlay` renders over the camera preview with:

- `role="timer"`
- `aria-live="assertive"`
- `aria-atomic="true"`
- localized `aria-label` (“N seconds remaining” / “Còn N giây”)
- large tabular countdown number
- **Cancel** button

Reduced-motion users do not get the pulse animation; the fallback styling uses a cream border instead of the full flash overlay.

## Capture Sequence

When the user activates the capture button:

1. The page checks camera status is `ready`, no capture/countdown/save is active, and a target slot exists.
2. Status moves to `countdown`.
3. `startCountdown(countdownSeconds)` runs.
4. If the countdown resolves `false`, status moves to `cancelled` and no frame is captured.
5. On completion, flash feedback is shown briefly (180ms timer).
6. `captureSlot` runs with the current video element and effective mirror value.
7. After capture, the flash timer is cleared, retake state is reset, and the review view opens if all slots are filled.
8. If the camera stops or leaves `ready`/`capturing` while counting down, `PhotoboothPage` cancels the countdown.

The countdown is part of the actual capture flow; it is not a standalone animation.

## Test Coverage

`src/test/photoboothEngine.test.ts` covers:

- Off countdown resolves immediately;
- 3-second countdown ticks 3 → 2 → 1 → complete;
- cancellation resolves false;
- starting a new countdown cancels the previous one;
- unmount resolves false and clears the timer.

`src/test/photoboothUi.test.tsx` verifies the overlay text, assertive live region, accessible label, and cancel action.

E2E test “runs a real countdown before capture” selects 3s, clicks capture, sees the timer overlay, and waits for the review screen after the countdown completes.
