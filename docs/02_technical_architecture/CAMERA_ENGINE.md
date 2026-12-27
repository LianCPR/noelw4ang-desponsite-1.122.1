# Camera Engine Architecture

## 1. Camera Lifecycle State Machine

`CameraService` encapsulates all `navigator.mediaDevices` interactions behind a strict state machine:

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> RequestingPermission : User clicks Enable Camera
    RequestingPermission --> Active : getUserMedia succeeds
    RequestingPermission --> PermissionDenied : NotAllowedError
    RequestingPermission --> DeviceUnavailable : NotFoundError / OverconstrainedError
    RequestingPermission --> HardwareError : NotReadableError / AbortError
    Active --> SwitchingCamera : User selects next device
    SwitchingCamera --> Active : New stream attached (old tracks stopped first)
    Active --> Idle : Route leave / tab hide / user exit (all tracks stopped)
```

---

## 2. Core Engineering Rules

1. **Permission-First (Never Auto-Prompt):** `getUserMedia` is invoked **only** in response to an explicit user click on *"Enable Camera"* (`REQ-BOOTH-01`).
2. **Guaranteed Stream Cleanup:**
   - Every acquired `MediaStream` is tracked in `CameraService`.
   - Switching cameras **stops all tracks on the previous stream before** requesting the new device (critical for Android & iOS Safari, which fail if two camera streams open simultaneously).
   - Unmounting `PhotoboothPage`, navigating away, or receiving `pagehide` / `visibilitychange` (hidden) immediately calls `track.stop()` and clears `video.srcObject = null`.
3. **Device Enumeration & Front/Rear Selection:**
   - Enumerate `videoinput` devices via `navigator.mediaDevices.enumerateDevices()` *after* permission is granted (labels are empty prior to permission).
   - Default to `facingMode: "user"` on mobile; provide a **Flip Camera** button when `videoInputs.length > 1` or when switching `facingMode` (`"user"` ↔ `"environment"`).
4. **Resolution & Constraints:**
   - Request ideal `1280×720` or `1920×1080` with graceful fallback (no `exact` constraints that throw `OverconstrainedError` on older webcams).
5. **Mirror Mode:**
   - Front-facing (`user`) camera previews mirror horizontally (`scaleX(-1)`) for natural posing; captured frames respect the user's mirror setting so text/poses match what they saw.
6. **iOS Safari Compatibility:**
   - `<video>` element must include `autoPlay`, `playsInline`, and `muted` attributes; handle `videoWidth === 0` readiness checks before allowing shutter capture.
7. **Error Mapping:** Map `DOMException` names (`NotAllowedError`, `NotFoundError`, `NotReadableError`) to friendly bilingual states with immediate **"Upload Photos Instead"** fallback.
