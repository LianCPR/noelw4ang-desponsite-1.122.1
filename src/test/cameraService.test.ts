import { afterEach, describe, expect, it, vi } from "vitest";
import { CameraService } from "@/features/photobooth/services/CameraService";

interface FakeTrack extends MediaStreamTrack {
  stop: ReturnType<typeof vi.fn>;
  emit: (type: string) => void;
}

function createFakeTrack(settings: MediaTrackSettings = {}): FakeTrack {
  const listeners = new Map<string, Set<() => void>>();
  const track = {
    stop: vi.fn(),
    getSettings: vi.fn(() => settings),
    addEventListener: vi.fn((type: string, callback: () => void) => {
      const set = listeners.get(type) ?? new Set<() => void>();
      set.add(callback);
      listeners.set(type, set);
    }),
    removeEventListener: vi.fn((type: string, callback: () => void) => {
      listeners.get(type)?.delete(callback);
    }),
    emit: (type: string) => {
      for (const callback of listeners.get(type) ?? []) {
        callback();
      }
    },
  };
  return track as unknown as FakeTrack;
}

function createFakeStream(track: FakeTrack): MediaStream {
  return {
    getTracks: () => [track],
    getVideoTracks: () => [track],
  } as unknown as MediaStream;
}

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

const originalMediaDevices = Object.getOwnPropertyDescriptor(navigator, "mediaDevices");

function installMediaDevices(overrides: Partial<MediaDevices> = {}) {
  const mediaDevices = {
    getUserMedia: vi.fn(),
    enumerateDevices: vi
      .fn()
      .mockResolvedValue([{ kind: "videoinput", deviceId: "cam-1", label: "Front Camera" }]),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    ...overrides,
  };
  Object.defineProperty(navigator, "mediaDevices", {
    configurable: true,
    value: mediaDevices,
  });
  return mediaDevices;
}

afterEach(() => {
  if (originalMediaDevices) {
    Object.defineProperty(navigator, "mediaDevices", originalMediaDevices);
  } else {
    Reflect.deleteProperty(navigator, "mediaDevices");
  }
  vi.restoreAllMocks();
});

describe("CameraService lifecycle", () => {
  it("requests camera only when startCamera is called and waits for markReady", async () => {
    const track = createFakeTrack({ deviceId: "cam-1", facingMode: "user" });
    const stream = createFakeStream(track);
    const mediaDevices = installMediaDevices({
      getUserMedia: vi.fn().mockResolvedValue(stream),
    });
    const service = new CameraService();

    expect(mediaDevices.getUserMedia).not.toHaveBeenCalled();
    expect(service.getSnapshot().status).toBe("idle");

    await expect(service.startCamera()).resolves.toBe(true);
    expect(mediaDevices.getUserMedia).toHaveBeenCalledTimes(1);
    expect(service.getSnapshot().status).toBe("initializing");
    expect(service.getSnapshot().stream).toBe(stream);

    service.markReady();
    expect(service.getSnapshot().status).toBe("ready");
  });

  it("stops a stream that resolves after cancellation", async () => {
    const track = createFakeTrack({ deviceId: "cam-1" });
    const stream = createFakeStream(track);
    const pending = deferred<MediaStream>();
    installMediaDevices({ getUserMedia: vi.fn(() => pending.promise) });
    const service = new CameraService();

    const startPromise = service.startCamera();
    expect(service.getSnapshot().status).toBe("requesting");

    service.stopAll();
    pending.resolve(stream);

    await expect(startPromise).resolves.toBe(false);
    expect(track.stop).toHaveBeenCalledTimes(1);
    expect(service.getSnapshot().status).toBe("idle");
    expect(service.getSnapshot().stream).toBeNull();
  });

  it("serializes concurrent starts and stops the superseded stream", async () => {
    const track1 = createFakeTrack({ deviceId: "cam-1" });
    const track2 = createFakeTrack({ deviceId: "cam-2" });
    const stream1 = createFakeStream(track1);
    const stream2 = createFakeStream(track2);
    const first = deferred<MediaStream>();
    const second = deferred<MediaStream>();
    const getUserMedia = vi
      .fn()
      .mockImplementationOnce(() => first.promise)
      .mockImplementationOnce(() => second.promise);
    installMediaDevices({ getUserMedia });
    const service = new CameraService();

    const firstStart = service.startCamera();
    const secondStart = service.startCamera();

    first.resolve(stream1);
    await expect(firstStart).resolves.toBe(false);
    expect(track1.stop).toHaveBeenCalledTimes(1);

    second.resolve(stream2);
    await expect(secondStart).resolves.toBe(true);
    expect(service.getSnapshot().stream).toBe(stream2);
    expect(service.getSnapshot().status).toBe("initializing");
  });

  it("stops the previous stream before switching devices", async () => {
    const track1 = createFakeTrack({ deviceId: "cam-1", facingMode: "user" });
    const track2 = createFakeTrack({ deviceId: "cam-2", facingMode: "environment" });
    const stream1 = createFakeStream(track1);
    const stream2 = createFakeStream(track2);
    const getUserMedia = vi.fn().mockResolvedValueOnce(stream1).mockResolvedValueOnce(stream2);
    const enumerateDevices = vi.fn().mockResolvedValue([
      { kind: "videoinput", deviceId: "cam-1", label: "Front Camera" },
      { kind: "videoinput", deviceId: "cam-2", label: "Back Camera" },
    ]);
    installMediaDevices({ getUserMedia, enumerateDevices });
    const service = new CameraService();

    await service.startCamera();
    service.markReady();
    await service.switchCamera();

    expect(track1.stop).toHaveBeenCalledTimes(1);
    expect(service.getSnapshot().activeDeviceId).toBe("cam-2");
    expect(service.getSnapshot().activeFacing).toBe("environment");
    expect(service.getSnapshot().stream).toBe(stream2);
  });

  it("maps permission denial to a friendly error", async () => {
    installMediaDevices({
      getUserMedia: vi
        .fn()
        .mockRejectedValue(new DOMException("Permission denied", "NotAllowedError")),
    });
    const service = new CameraService();

    await expect(service.startCamera()).resolves.toBe(false);
    expect(service.getSnapshot().status).toBe("error");
    expect(service.getSnapshot().error?.code).toBe("NOT_ALLOWED");
    expect(service.getSnapshot().stream).toBeNull();
  });

  it("reports unsupported when mediaDevices is unavailable", async () => {
    Object.defineProperty(navigator, "mediaDevices", {
      configurable: true,
      value: undefined,
    });
    const service = new CameraService();

    await expect(service.startCamera()).resolves.toBe(false);
    expect(service.getSnapshot().status).toBe("unsupported");
    expect(service.getSnapshot().error?.code).toBe("UNSUPPORTED");
  });

  it("maps a NotSupportedError from getUserMedia to unsupported", async () => {
    installMediaDevices({
      getUserMedia: vi
        .fn()
        .mockRejectedValue(new DOMException("Not supported", "NotSupportedError")),
    });
    const service = new CameraService();

    await expect(service.startCamera()).resolves.toBe(false);
    expect(service.getSnapshot().status).toBe("error");
    expect(service.getSnapshot().error?.code).toBe("UNSUPPORTED");
  });

  it("handles a disconnected camera track", async () => {
    const track = createFakeTrack({ deviceId: "cam-1" });
    const stream = createFakeStream(track);
    installMediaDevices({ getUserMedia: vi.fn().mockResolvedValue(stream) });
    const service = new CameraService();

    await service.startCamera();
    service.markReady();
    track.emit("ended");

    expect(service.getSnapshot().status).toBe("error");
    expect(service.getSnapshot().error?.code).toBe("DISCONNECTED");
    expect(service.getSnapshot().stream).toBeNull();
  });

  it("keeps repeated stopAll calls safe and idempotent", async () => {
    const track = createFakeTrack({ deviceId: "cam-1" });
    const stream = createFakeStream(track);
    installMediaDevices({ getUserMedia: vi.fn().mockResolvedValue(stream) });
    const service = new CameraService();

    await service.startCamera();
    service.stopAll();
    service.stopAll();

    expect(track.stop).toHaveBeenCalledTimes(1);
    expect(service.getSnapshot().status).toBe("idle");
    expect(service.getSnapshot().stream).toBeNull();
  });
});

describe("CameraService image quality", () => {
  it("asks for a 1080p stream and applies continuous autofocus when supported", async () => {
    const track = createFakeTrack({ deviceId: "cam-1", facingMode: "user" });
    const applyConstraints = vi.fn().mockResolvedValue(undefined);
    Object.assign(track, {
      getCapabilities: vi.fn(() => ({ focusMode: ["manual", "continuous"] })),
      applyConstraints,
    });
    const media = installMediaDevices() as unknown as { getUserMedia: ReturnType<typeof vi.fn> };
    media.getUserMedia.mockResolvedValue(createFakeStream(track));

    const service = new CameraService();
    await service.startCamera({ facingMode: "user" });

    expect(media.getUserMedia).toHaveBeenCalledTimes(1);
    const constraints = media.getUserMedia.mock.calls[0]![0] as MediaStreamConstraints;
    const video = constraints.video as MediaTrackConstraints;
    expect(video.width).toEqual({ ideal: 1920 });
    expect(video.height).toEqual({ ideal: 1080 });
    expect(video.frameRate).toEqual({ ideal: 30 });
    expect(video.facingMode).toBe("user");
    await vi.waitFor(() =>
      expect(applyConstraints).toHaveBeenCalledWith({ advanced: [{ focusMode: "continuous" }] }),
    );
    service.stopAll();
  });

  it("retries once without size hints when the driver rejects them", async () => {
    const track = createFakeTrack({ deviceId: "cam-1", facingMode: "user" });
    const media = installMediaDevices() as unknown as { getUserMedia: ReturnType<typeof vi.fn> };
    media.getUserMedia
      .mockRejectedValueOnce(new DOMException("too strict", "OverconstrainedError"))
      .mockResolvedValueOnce(createFakeStream(track));

    const service = new CameraService();
    await service.startCamera({ facingMode: "user" });

    expect(media.getUserMedia).toHaveBeenCalledTimes(2);
    const retry = (media.getUserMedia.mock.calls[1]![0] as MediaStreamConstraints)
      .video as MediaTrackConstraints;
    expect(retry.width).toBeUndefined();
    expect(retry.facingMode).toBe("user");
    expect(service.getSnapshot().stream).not.toBeNull();
    expect(service.getSnapshot().error).toBeNull();
    service.stopAll();
  });

  it("never lets an autofocus failure block the camera", async () => {
    const track = createFakeTrack({ deviceId: "cam-1" });
    Object.assign(track, {
      getCapabilities: vi.fn(() => ({ focusMode: ["continuous"] })),
      applyConstraints: vi.fn().mockRejectedValue(new Error("nope")),
    });
    const media = installMediaDevices() as unknown as { getUserMedia: ReturnType<typeof vi.fn> };
    media.getUserMedia.mockResolvedValue(createFakeStream(track));

    const service = new CameraService();
    await service.startCamera({ facingMode: "user" });

    // "ready" is reserved for the moment the <video> actually plays; here the stream is live.
    expect(service.getSnapshot().stream).not.toBeNull();
    expect(service.getSnapshot().error).toBeNull();
    service.stopAll();
  });
});
