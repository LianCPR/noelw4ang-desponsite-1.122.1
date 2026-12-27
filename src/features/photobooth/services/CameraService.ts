import type {
  CameraDeviceInfo,
  CameraErrorInfo,
  CameraFacing,
  CameraStatus,
} from "../domain/camera.types";
import { getCameraErrorInfo, mapDomErrorToCameraError } from "../utils/cameraErrors";
import { PHOTOBOOTH_QUALITY } from "../domain/photobooth.quality";

export interface CameraSnapshot {
  status: CameraStatus;
  stream: MediaStream | null;
  devices: CameraDeviceInfo[];
  activeDeviceId: string | null;
  activeFacing: CameraFacing;
  error: CameraErrorInfo | null;
}

export interface CameraStartOptions {
  deviceId?: string;
  facingMode?: "user" | "environment";
}

type Listener = (snapshot: CameraSnapshot) => void;

function inferFacingFromLabel(label: string): CameraFacing {
  const lower = label.toLowerCase();
  if (lower.includes("back") || lower.includes("rear") || lower.includes("environment")) {
    return "environment";
  }
  if (lower.includes("front") || lower.includes("user") || lower.includes("facetime")) {
    return "user";
  }
  return "unknown";
}

export class CameraService {
  private snapshot: CameraSnapshot = {
    status: "idle",
    stream: null,
    devices: [],
    activeDeviceId: null,
    activeFacing: "user",
    error: null,
  };

  private listeners = new Set<Listener>();
  private deviceChangeBound = false;
  private requestSequence = 0;
  private pendingStart: Promise<boolean> | null = null;
  private activeTrack: MediaStreamTrack | null = null;
  private trackEndedHandler: (() => void) | null = null;

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener(this.snapshot);
    return () => {
      this.listeners.delete(listener);
    };
  }

  getSnapshot(): CameraSnapshot {
    return this.snapshot;
  }

  private setSnapshot(partial: Partial<CameraSnapshot>): void {
    this.snapshot = { ...this.snapshot, ...partial };
    for (const listener of this.listeners) {
      listener(this.snapshot);
    }
  }

  isSupported(): boolean {
    return (
      typeof navigator !== "undefined" &&
      Boolean(navigator.mediaDevices) &&
      typeof navigator.mediaDevices.getUserMedia === "function"
    );
  }

  private handleDeviceChange = async (): Promise<void> => {
    if (!this.snapshot.stream) return;
    const devices = await this.enumerateCameras();
    const activeId = this.snapshot.activeDeviceId;
    if (activeId && devices.length > 0 && !devices.some((d) => d.deviceId === activeId)) {
      this.stopCurrentStream();
      this.detachDeviceChangeListener();
      this.setSnapshot({
        status: "error",
        stream: null,
        devices,
        activeDeviceId: null,
        error: getCameraErrorInfo("DISCONNECTED"),
      });
    } else {
      this.setSnapshot({ devices });
    }
  };

  private attachDeviceChangeListener(): void {
    if (
      !this.deviceChangeBound &&
      typeof navigator !== "undefined" &&
      navigator.mediaDevices?.addEventListener
    ) {
      navigator.mediaDevices.addEventListener("devicechange", this.handleDeviceChange);
      this.deviceChangeBound = true;
    }
  }

  private detachDeviceChangeListener(): void {
    if (
      this.deviceChangeBound &&
      typeof navigator !== "undefined" &&
      navigator.mediaDevices?.removeEventListener
    ) {
      navigator.mediaDevices.removeEventListener("devicechange", this.handleDeviceChange);
      this.deviceChangeBound = false;
    }
  }

  async enumerateCameras(): Promise<CameraDeviceInfo[]> {
    if (!this.isSupported() || !navigator.mediaDevices.enumerateDevices) {
      return [];
    }
    try {
      const all = await navigator.mediaDevices.enumerateDevices();
      return all
        .filter((d) => d.kind === "videoinput")
        .map((d, index) => ({
          deviceId: d.deviceId,
          label: d.label || `Camera ${index + 1}`,
          facing: inferFacingFromLabel(d.label),
        }));
    } catch {
      return [];
    }
  }

  private stopStreamTracks(stream: MediaStream | null): void {
    if (!stream) return;
    for (const track of stream.getTracks()) {
      track.stop();
    }
  }

  private detachTrackEndedListener(): void {
    if (this.activeTrack && this.trackEndedHandler) {
      if (typeof this.activeTrack.removeEventListener === "function") {
        this.activeTrack.removeEventListener("ended", this.trackEndedHandler);
      }
    }
    this.activeTrack = null;
    this.trackEndedHandler = null;
  }

  private stopCurrentStream(): void {
    this.detachTrackEndedListener();
    this.stopStreamTracks(this.snapshot.stream);
  }

  /**
   * Best-effort: ask the camera for continuous autofocus / exposure where the
   * browser exposes those controls (mostly Chromium on Android and some webcams).
   * Failure is ignored on purpose; this is an enhancement, never a requirement.
   */
  private async tuneTrackForSharpness(stream: MediaStream): Promise<void> {
    const track = stream.getVideoTracks?.()[0];
    if (!track || typeof track.getCapabilities !== "function") return;
    try {
      const caps = track.getCapabilities() as MediaTrackCapabilities & {
        focusMode?: string[];
        exposureMode?: string[];
        whiteBalanceMode?: string[];
      };
      const advanced: Record<string, string>[] = [];
      if (caps.focusMode?.includes("continuous")) advanced.push({ focusMode: "continuous" });
      if (caps.exposureMode?.includes("continuous")) advanced.push({ exposureMode: "continuous" });
      if (caps.whiteBalanceMode?.includes("continuous")) {
        advanced.push({ whiteBalanceMode: "continuous" });
      }
      if (advanced.length > 0 && typeof track.applyConstraints === "function") {
        await track.applyConstraints({ advanced } as MediaTrackConstraints);
      }
    } catch {
      // Unsupported control: keep the default camera behavior.
    }
  }

  private async acquireStream(requestId: number, options?: CameraStartOptions): Promise<boolean> {
    const target: MediaTrackConstraints = options?.deviceId
      ? { deviceId: { ideal: options.deviceId } }
      : { facingMode: options?.facingMode ?? "user" };

    // Ask for a high-quality stream first (1080p@30). Browsers pick the closest
    // supported mode, so devices that cannot reach 1080p still start normally.
    const highQuality: MediaTrackConstraints = {
      ...target,
      width: { ideal: PHOTOBOOTH_QUALITY.streamIdealWidth },
      height: { ideal: PHOTOBOOTH_QUALITY.streamIdealHeight },
      frameRate: { ideal: PHOTOBOOTH_QUALITY.streamIdealFrameRate },
    };

    try {
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: highQuality, audio: false });
      } catch (firstError) {
        // Some drivers reject unusual size/frame-rate hints. Retry once with only the
        // camera selection so a quality hint can never block the camera entirely.
        if (!(firstError instanceof DOMException) || firstError.name !== "OverconstrainedError") {
          throw firstError;
        }
        stream = await navigator.mediaDevices.getUserMedia({ video: target, audio: false });
      }

      void this.tuneTrackForSharpness(stream);

      if (requestId !== this.requestSequence) {
        this.stopStreamTracks(stream);
        return false;
      }

      this.setSnapshot({ status: "initializing", stream, error: null });
      this.attachDeviceChangeListener();

      const devices = await this.enumerateCameras();
      if (requestId !== this.requestSequence) {
        this.stopStreamTracks(stream);
        this.detachDeviceChangeListener();
        return false;
      }

      const activeTrack = stream.getVideoTracks()[0] ?? null;
      const settings =
        activeTrack && typeof activeTrack.getSettings === "function"
          ? activeTrack.getSettings()
          : {};
      const activeDeviceId = settings.deviceId ?? options?.deviceId ?? devices[0]?.deviceId ?? null;
      const activeFacing: CameraFacing =
        settings.facingMode === "environment"
          ? "environment"
          : settings.facingMode === "user"
            ? "user"
            : (options?.facingMode ??
              devices.find((d) => d.deviceId === activeDeviceId)?.facing ??
              "user");

      this.activeTrack = activeTrack;
      if (activeTrack && typeof activeTrack.addEventListener === "function") {
        const handler = () => {
          if (
            this.snapshot.stream === stream &&
            (this.snapshot.status === "initializing" ||
              this.snapshot.status === "ready" ||
              this.snapshot.status === "capturing")
          ) {
            this.stopCurrentStream();
            this.detachDeviceChangeListener();
            this.setSnapshot({
              status: "error",
              stream: null,
              activeDeviceId: null,
              error: getCameraErrorInfo("DISCONNECTED"),
            });
          }
        };
        this.trackEndedHandler = handler;
        activeTrack.addEventListener("ended", handler);
      }

      this.setSnapshot({
        status: "initializing",
        stream,
        devices,
        activeDeviceId,
        activeFacing,
        error: null,
      });
      return true;
    } catch (error) {
      if (requestId !== this.requestSequence) {
        return false;
      }
      const mapped = mapDomErrorToCameraError(error);
      if (import.meta.env.DEV) {
        console.warn("[CameraService] startCamera error:", error);
      }
      this.setSnapshot({
        status: "error",
        stream: null,
        activeDeviceId: null,
        error: mapped,
      });
      return false;
    }
  }

  async startCamera(options?: CameraStartOptions): Promise<boolean> {
    if (!this.isSupported()) {
      this.setSnapshot({
        status: "unsupported",
        stream: null,
        activeDeviceId: null,
        error: getCameraErrorInfo("UNSUPPORTED"),
      });
      return false;
    }

    const requestId = ++this.requestSequence;
    this.stopCurrentStream();
    this.setSnapshot({
      status: "requesting",
      stream: null,
      activeDeviceId: null,
      error: null,
    });

    // Serialize getUserMedia calls. A superseded request stops its own stream
    // as soon as it resolves, so two active streams never compete.
    const previous = this.pendingStart;
    if (previous) {
      try {
        await previous;
      } catch {
        // The previous request handles its own errors.
      }
    }
    if (requestId !== this.requestSequence) {
      return false;
    }

    const run = this.acquireStream(requestId, options);
    this.pendingStart = run;
    try {
      return await run;
    } finally {
      if (this.pendingStart === run) {
        this.pendingStart = null;
      }
    }
  }

  markReady(): void {
    if (this.snapshot.stream && this.snapshot.status === "initializing") {
      this.setSnapshot({ status: "ready" });
    }
  }

  async switchCamera(): Promise<boolean> {
    const { devices, activeDeviceId, activeFacing } = this.snapshot;
    if (devices.length > 1 && activeDeviceId) {
      const idx = devices.findIndex((d) => d.deviceId === activeDeviceId);
      const next = devices[(idx + 1) % devices.length];
      if (next) {
        return this.startCamera({ deviceId: next.deviceId });
      }
    }

    const nextFacing = activeFacing === "user" ? "environment" : "user";
    return this.startCamera({ facingMode: nextFacing });
  }

  setCapturing(isCapturing: boolean): void {
    if (this.snapshot.status === "ready" || this.snapshot.status === "capturing") {
      this.setSnapshot({ status: isCapturing ? "capturing" : "ready" });
    }
  }

  reportPlaybackError(): void {
    this.stopAll();
    this.setSnapshot({
      status: "error",
      stream: null,
      activeDeviceId: null,
      error: getCameraErrorInfo("PLAYBACK_FAILED"),
    });
  }

  stopAll(): void {
    this.requestSequence += 1;
    this.setSnapshot({ status: "stopping" });
    this.stopCurrentStream();
    this.detachDeviceChangeListener();
    this.setSnapshot({
      status: "idle",
      stream: null,
      activeDeviceId: null,
      activeFacing: "user",
      error: null,
    });
  }
}

export const cameraService = new CameraService();
