import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useCountdown } from "@/features/photobooth/hooks/useCountdown";
import { captureVideoFrame } from "@/features/photobooth/services/PhotoCaptureService";
import { renderPhotoStrip } from "@/features/photobooth/services/PhotoStripRenderer";
import { PHOTOBOOTH_LAYOUTS } from "@/features/photobooth/domain/photobooth.layouts";
import type { CapturedPhoto } from "@/features/photobooth/domain/photobooth.types";

function makePhoto(index = 0): CapturedPhoto {
  return {
    id: `photo-${index}`,
    blob: new Blob(["image"], { type: "image/jpeg" }),
    thumbnail: new Blob(["thumb"], { type: "image/jpeg" }),
    width: 800,
    height: 600,
    mimeType: "image/jpeg",
    fileSize: 5,
    createdAt: 1000 + index,
    sessionId: "session-1",
  };
}

function createCanvasContext(options: { roundRect?: ReturnType<typeof vi.fn> } = {}) {
  const ctx = {
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    scale: vi.fn(),
    drawImage: vi.fn(),
    fillRect: vi.fn(),
    strokeRect: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    quadraticCurveTo: vi.fn(),
    closePath: vi.fn(),
    clip: vi.fn(),
    stroke: vi.fn(),
    fillText: vi.fn(),
    imageSmoothingEnabled: false,
    imageSmoothingQuality: "low",
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 1,
    font: "",
    textAlign: "left",
    textBaseline: "alphabetic",
  };
  if (options.roundRect) {
    Object.assign(ctx, { roundRect: options.roundRect });
  }
  return ctx as unknown as CanvasRenderingContext2D;
}

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("useCountdown", () => {
  it("resolves immediately when countdown is off", async () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useCountdown());

    let promise: Promise<boolean>;
    act(() => {
      promise = result.current.startCountdown(0);
    });

    await expect(promise!).resolves.toBe(true);
    expect(result.current.secondsLeft).toBeNull();
  });

  it("counts down 3, 2, 1 and completes", async () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useCountdown());

    let promise: Promise<boolean>;
    act(() => {
      promise = result.current.startCountdown(3);
    });
    expect(result.current.secondsLeft).toBe(3);

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(result.current.secondsLeft).toBe(2);

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(result.current.secondsLeft).toBe(1);

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(result.current.secondsLeft).toBeNull();
    await expect(promise!).resolves.toBe(true);
  });

  it("cancels an active countdown and resolves false", async () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useCountdown());

    let promise: Promise<boolean>;
    act(() => {
      promise = result.current.startCountdown(5);
    });
    act(() => {
      result.current.cancelCountdown();
    });

    await expect(promise!).resolves.toBe(false);
    expect(result.current.secondsLeft).toBeNull();
  });

  it("cancels the previous countdown when a new one starts", async () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useCountdown());

    let first: Promise<boolean>;
    let second: Promise<boolean>;
    act(() => {
      first = result.current.startCountdown(3);
    });
    act(() => {
      second = result.current.startCountdown(5);
    });

    await expect(first!).resolves.toBe(false);
    expect(result.current.secondsLeft).toBe(5);

    act(() => {
      vi.advanceTimersByTime(5000);
    });
    await expect(second!).resolves.toBe(true);
  });

  it("resolves false and clears the timer on unmount", async () => {
    vi.useFakeTimers();
    const { result, unmount } = renderHook(() => useCountdown());

    let promise: Promise<boolean>;
    act(() => {
      promise = result.current.startCountdown(10);
    });
    unmount();

    await expect(promise!).resolves.toBe(false);
  });
});

describe("PhotoCaptureService", () => {
  it("captures a mirrored frame with metadata and thumbnail", async () => {
    const ctx = createCanvasContext();
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(ctx);
    vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation(function (
      callback: BlobCallback,
      type?: string,
    ) {
      callback(new Blob(["encoded"], { type: type ?? "image/png" }));
    });

    const video = { videoWidth: 1280, videoHeight: 960, readyState: 4 } as HTMLVideoElement;
    const photo = await captureVideoFrame({
      video,
      sessionId: "session-1",
      mirror: true,
    });

    expect(photo.width).toBe(1280);
    expect(photo.height).toBe(960);
    expect(photo.mimeType).toBe("image/webp");
    expect(photo.sessionId).toBe("session-1");
    expect(photo.fileSize).toBeGreaterThan(0);
    expect(photo.blob.size).toBeGreaterThan(0);
    expect(photo.thumbnail.size).toBeGreaterThan(0);
    expect(ctx.translate).toHaveBeenCalledWith(1280, 0);
    expect(ctx.scale).toHaveBeenCalledWith(-1, 1);
  });

  it("falls back to JPEG when WebP encoding is unavailable", async () => {
    const ctx = createCanvasContext();
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(ctx);
    vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation(function (
      callback: BlobCallback,
      type?: string,
    ) {
      if (type === "image/webp") {
        callback(null);
        return;
      }
      callback(new Blob(["jpeg"], { type: type ?? "image/jpeg" }));
    });

    const video = { videoWidth: 640, videoHeight: 480, readyState: 4 } as HTMLVideoElement;
    const photo = await captureVideoFrame({ video, sessionId: "s", mirror: false });

    expect(photo.mimeType).toBe("image/jpeg");
    expect(photo.width).toBe(640);
    expect(photo.height).toBe(480);
  });

  it("rejects invalid video dimensions or unready video", async () => {
    const video = { videoWidth: 0, videoHeight: 0, readyState: 4 } as HTMLVideoElement;
    await expect(captureVideoFrame({ video, sessionId: "s", mirror: false })).rejects.toThrow(
      "CAPTURE_FAILED",
    );

    const unready = { videoWidth: 640, videoHeight: 480, readyState: 1 } as HTMLVideoElement;
    await expect(
      captureVideoFrame({ video: unready, sessionId: "s", mirror: false }),
    ).rejects.toThrow("CAPTURE_FAILED");
  });

  it("bounds large captures to the configured long edge", async () => {
    const ctx = createCanvasContext();
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(ctx);
    vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation(function (
      callback: BlobCallback,
      type?: string,
    ) {
      callback(new Blob(["encoded"], { type: type ?? "image/png" }));
    });

    const video = { videoWidth: 4000, videoHeight: 3000, readyState: 4 } as HTMLVideoElement;
    const photo = await captureVideoFrame({
      video,
      sessionId: "s",
      mirror: false,
      maxLongEdge: 1920,
    });

    expect(photo.width).toBe(1920);
    expect(photo.height).toBe(1440);
  });
});

describe("captureVideoFrame viewfinder crop", () => {
  it("center-crops a 16:9 stream to the 4:3 viewfinder so the photo matches what was shown", async () => {
    const draw = vi.fn();
    const ctx = { ...createCanvasContext(), drawImage: draw };
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(ctx);
    vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation(function (
      callback: BlobCallback,
      type?: string,
    ) {
      callback(new Blob(["x"], { type: type ?? "image/webp" }));
    });
    const video = document.createElement("video");
    Object.defineProperty(video, "videoWidth", { value: 1920 });
    Object.defineProperty(video, "videoHeight", { value: 1080 });
    Object.defineProperty(video, "readyState", { value: 4 });

    const photo = await captureVideoFrame({ video, sessionId: "s", mirror: false });

    expect(photo.width / photo.height).toBeCloseTo(4 / 3, 2);
    expect(photo.height).toBe(1080);
    expect(photo.width).toBe(1440);
    // Source rect: full height, 1440px wide, centered (240px trimmed from each side).
    expect(draw).toHaveBeenCalledWith(video, 240, 0, 1440, 1080, 0, 0, 1440, 1080);
  });
});

describe("PhotoStripRenderer", () => {
  it("renders crisp (above design size) while respecting the 4096px safety cap", async () => {
    const ctx = createCanvasContext({ roundRect: vi.fn() });
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(ctx);
    let lastSize = { width: 0, height: 0 };
    vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation(function (
      this: HTMLCanvasElement,
      callback: BlobCallback,
      type?: string,
    ) {
      lastSize = { width: this.width, height: this.height };
      callback(new Blob(["strip"], { type: type ?? "image/png" }));
    });
    vi.stubGlobal(
      "createImageBitmap",
      vi.fn().mockResolvedValue({ width: 800, height: 600, close: vi.fn() }),
    );

    const photos = [makePhoto(0), makePhoto(1), makePhoto(2), makePhoto(3)];
    const blob = await renderPhotoStrip({
      layoutId: "4",
      photos,
      dateLabel: "Dec 16, 2026",
    });

    expect(blob.size).toBeGreaterThan(0);
    expect(Math.max(lastSize.width, lastSize.height)).toBeLessThanOrEqual(4096);
    expect(lastSize.height).toBe(4096);
    expect(lastSize.width).toBeLessThan(lastSize.height);
    // The 4-photo design canvas is 720px wide; crisp output must exceed it.
    expect(lastSize.width).toBeGreaterThan(PHOTOBOOTH_LAYOUTS["4"].canvasWidth);
  });

  it("honours an explicit maxLongEdge and scale override", async () => {
    const ctx = createCanvasContext({ roundRect: vi.fn() });
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(ctx);
    const sizes: { width: number; height: number }[] = [];
    vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation(function (
      this: HTMLCanvasElement,
      callback: BlobCallback,
      type?: string,
    ) {
      sizes.push({ width: this.width, height: this.height });
      callback(new Blob(["strip"], { type: type ?? "image/png" }));
    });
    vi.stubGlobal(
      "createImageBitmap",
      vi.fn().mockResolvedValue({ width: 800, height: 600, close: vi.fn() }),
    );

    await renderPhotoStrip({
      layoutId: "4",
      photos: [makePhoto(0), makePhoto(1), makePhoto(2), makePhoto(3)],
      maxLongEdge: 1920,
    });
    await renderPhotoStrip({ layoutId: "1", photos: [makePhoto(0)], scale: 1 });

    expect(sizes[0]!.height).toBe(1920);
    expect(sizes[1]).toEqual({ width: 1200, height: 1052 });
  });

  it("falls back to manual rounded paths when roundRect is unavailable", async () => {
    const ctx = createCanvasContext();
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(ctx);
    vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation(function (
      callback: BlobCallback,
      type?: string,
    ) {
      callback(new Blob(["strip"], { type: type ?? "image/png" }));
    });
    vi.stubGlobal(
      "createImageBitmap",
      vi.fn().mockResolvedValue({ width: 800, height: 600, close: vi.fn() }),
    );

    await renderPhotoStrip({ layoutId: "1", photos: [makePhoto()] });

    expect(ctx.quadraticCurveTo).toHaveBeenCalled();
  });

  it("uses roundRect when the browser supports it", async () => {
    const roundRect = vi.fn();
    const ctx = createCanvasContext({ roundRect });
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(ctx);
    vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation(function (
      callback: BlobCallback,
      type?: string,
    ) {
      callback(new Blob(["strip"], { type: type ?? "image/png" }));
    });
    vi.stubGlobal(
      "createImageBitmap",
      vi.fn().mockResolvedValue({ width: 800, height: 600, close: vi.fn() }),
    );

    await renderPhotoStrip({ layoutId: "1", photos: [makePhoto()] });

    expect(roundRect).toHaveBeenCalled();
  });

  it("localizes the generated date and supports JPEG output", async () => {
    const ctx = createCanvasContext({ roundRect: vi.fn() });
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(ctx);
    const toBlob = vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation(function (
      callback: BlobCallback,
      type?: string,
    ) {
      callback(new Blob(["strip"], { type: type ?? "image/png" }));
    });
    vi.stubGlobal(
      "createImageBitmap",
      vi.fn().mockResolvedValue({ width: 800, height: 600, close: vi.fn() }),
    );
    const dateSpy = vi
      .spyOn(Date.prototype, "toLocaleDateString")
      .mockReturnValue("16 thg 12, 2026");

    await renderPhotoStrip({
      layoutId: "1",
      photos: [makePhoto()],
      locale: "vi-VN",
      format: "jpeg",
    });

    expect(dateSpy).toHaveBeenCalledWith("vi-VN", expect.any(Object));
    expect(ctx.fillText).toHaveBeenCalledWith(
      "16 THG 12, 2026",
      expect.any(Number),
      expect.any(Number),
    );
    expect(toBlob).toHaveBeenCalledWith(expect.any(Function), "image/jpeg", 0.95);
  });

  it("falls back to an image element when createImageBitmap rejects", async () => {
    const ctx = createCanvasContext({ roundRect: vi.fn() });
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(ctx);
    vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation(function (
      callback: BlobCallback,
      type?: string,
    ) {
      callback(new Blob(["strip"], { type: type ?? "image/png" }));
    });
    vi.stubGlobal("createImageBitmap", vi.fn().mockRejectedValue(new Error("no bitmap")));
    vi.stubGlobal("URL", {
      createObjectURL: vi.fn(() => "blob:mock"),
      revokeObjectURL: vi.fn(),
    });
    class FakeImage {
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      naturalWidth = 800;
      naturalHeight = 600;
      set src(_value: string) {
        queueMicrotask(() => this.onload?.());
      }
    }
    vi.stubGlobal("Image", FakeImage);

    const blob = await renderPhotoStrip({ layoutId: "1", photos: [makePhoto()] });
    expect(blob.size).toBeGreaterThan(0);
  });

  it("renders all five P0 layouts at 2x within the safety caps", async () => {
    const ctx = createCanvasContext({ roundRect: vi.fn() });
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(ctx);
    const counts = { "1": 1, "2": 2, "3": 3, "4": 4, "6": 6 } as const;
    let currentLayout: keyof typeof counts = "1";
    const sizes: Partial<Record<keyof typeof counts, { width: number; height: number }>> = {};
    vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation(function (
      this: HTMLCanvasElement,
      callback: BlobCallback,
      type?: string,
    ) {
      sizes[currentLayout] = { width: this.width, height: this.height };
      callback(new Blob(["strip"], { type: type ?? "image/png" }));
    });
    vi.stubGlobal(
      "createImageBitmap",
      vi.fn().mockResolvedValue({ width: 800, height: 600, close: vi.fn() }),
    );

    for (const layoutId of ["1", "2", "3", "4", "6"] as const) {
      currentLayout = layoutId;
      const photos = Array.from({ length: counts[layoutId] }, (_, index) => makePhoto(index));
      const blob = await renderPhotoStrip({
        layoutId,
        photos,
        dateLabel: "Dec 16, 2026",
      });
      expect(blob.size).toBeGreaterThan(0);
      const size = sizes[layoutId];
      expect(size).toBeDefined();
      expect(Math.max(size!.width, size!.height)).toBeLessThanOrEqual(4096);
      expect(size!.width * size!.height).toBeLessThanOrEqual(14_000_000);
    }

    // Design size x2, clamped by the 4096px long-edge cap (only the 4-photo strip hits it).
    expect(sizes["1"]).toEqual({ width: 2400, height: 2104 });
    expect(sizes["2"]).toEqual({ width: 1600, height: 2600 });
    expect(sizes["3"]).toEqual({ width: 1520, height: 3536 });
    expect(sizes["4"]).toEqual({ width: 1349, height: 4096 });
    expect(sizes["6"]).toEqual({ width: 2400, height: 2958 });
  });

  it("rejects when there are not enough photos for the layout", async () => {
    await expect(renderPhotoStrip({ layoutId: "2", photos: [makePhoto()] })).rejects.toThrow(
      "RENDER_FAILED",
    );
  });
});
