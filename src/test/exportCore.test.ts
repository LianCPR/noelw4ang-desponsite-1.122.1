import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { APP_CONFIG } from "@/app/config/appConfig";
import {
  DEFAULT_EXPORT_SETTINGS,
  ExportError,
  getExportCap,
  resolveTargetLongEdge,
} from "@/features/export/domain/export.types";
import {
  detectFormatSupport,
  encodeCanvas,
  resetFormatSupportCache,
} from "@/features/export/services/formats";
import {
  archiveFilename,
  assignFilenames,
  buildFilename,
  slugify,
} from "@/features/export/services/filenames";
import { runQueue, type QueueTask } from "@/features/export/services/ExportQueue";
import { downloadBlob, getShareSupport, shareFiles } from "@/features/export/services/ShareService";
import { createZip, crc32 } from "@/features/export/services/zip";

function readBytes(blob: Blob): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(new Uint8Array(reader.result as ArrayBuffer));
    reader.onerror = () => reject(reader.error);
    reader.readAsArrayBuffer(blob);
  });
}

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
  resetFormatSupportCache();
});

describe("export size rules", () => {
  it("never exceeds the approved long-edge bounds and leaves them untouched", () => {
    expect(getExportCap(false)).toBe(APP_CONFIG.exportBounds.desktopMaxLongEdge);
    expect(getExportCap(true)).toBe(APP_CONFIG.exportBounds.mobileMaxLongEdge);
    for (const cap of [1920, 2400]) {
      expect(resolveTargetLongEdge("full", cap)).toBe(cap);
      expect(resolveTargetLongEdge("medium", cap)).toBeLessThanOrEqual(cap);
      expect(resolveTargetLongEdge("small", cap)).toBeLessThanOrEqual(
        resolveTargetLongEdge("medium", cap),
      );
    }
    expect(resolveTargetLongEdge("medium", 1200)).toBe(1200);
    expect(APP_CONFIG.exportBounds).toEqual({
      desktopMaxLongEdge: 2400,
      mobileMaxLongEdge: 1920,
      defaultJpegQuality: 0.92,
    });
    expect(DEFAULT_EXPORT_SETTINGS).toMatchObject({ format: "png", size: "full", quality: 0.92 });
  });
});

describe("format support and encoding", () => {
  function stubCanvas(produce: (mime: string) => Blob | null) {
    const toBlob = vi.fn(function (
      this: HTMLCanvasElement,
      cb: BlobCallback,
      mime?: string,
      _quality?: number,
    ) {
      cb(produce(mime ?? "image/png"));
    });
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
      fillStyle: "",
      fillRect: vi.fn(),
    } as unknown as CanvasRenderingContext2D);
    vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation(toBlob as never);
    return toBlob;
  }

  it("reports a format as supported only when the browser really produces that MIME type", async () => {
    // A browser that cannot encode WebP silently returns PNG.
    stubCanvas((mime) => new Blob(["x"], { type: mime === "image/webp" ? "image/png" : mime }));
    expect(await detectFormatSupport(true)).toEqual({ png: true, jpeg: true, webp: false });
  });

  it("reports nothing as supported when no canvas is available", async () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    expect(await detectFormatSupport(true)).toEqual({ png: false, jpeg: false, webp: false });
  });

  it("encodes in exactly the requested format and passes quality only to lossy formats", async () => {
    const toBlob = stubCanvas((mime) => new Blob(["data"], { type: mime }));
    const canvas = document.createElement("canvas");
    expect((await encodeCanvas(canvas, "png", 0.5)).type).toBe("image/png");
    expect((await encodeCanvas(canvas, "jpeg", 0.8)).type).toBe("image/jpeg");
    expect((await encodeCanvas(canvas, "webp", 0.7)).type).toBe("image/webp");
    expect(toBlob.mock.calls.map((call) => call[2])).toEqual([undefined, 0.8, 0.7]);
  });

  it("refuses to silently convert: a wrong MIME type is an unsupported_format error", async () => {
    stubCanvas(() => new Blob(["data"], { type: "image/png" }));
    await expect(encodeCanvas(document.createElement("canvas"), "webp", 0.9)).rejects.toMatchObject(
      {
        code: "unsupported_format",
      },
    );
  });

  it("maps empty output and encoder exceptions to encode_failed", async () => {
    stubCanvas(() => null);
    await expect(encodeCanvas(document.createElement("canvas"), "png", 1)).rejects.toMatchObject({
      code: "encode_failed",
    });
    vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation(() => {
      throw new Error("boom");
    });
    const error = await encodeCanvas(document.createElement("canvas"), "png", 1).catch((e) => e);
    expect(error).toBeInstanceOf(ExportError);
    expect(error.code).toBe("encode_failed");
  });
});

describe("file names", () => {
  it("builds the documented example names", () => {
    expect(buildFilename({ namePrefix: "photobooth" }, 1, "png")).toBe(
      "christmas-photobooth-001.png",
    );
    expect(buildFilename({ namePrefix: "memory", nameHint: "2026" }, 1, "jpeg")).toBe(
      "christmas-memory-2026-001.jpg",
    );
    expect(buildFilename({ namePrefix: "scrapbook", nameHint: "page" }, 1, "png")).toBe(
      "christmas-scrapbook-page-001.png",
    );
    expect(buildFilename({ namePrefix: "postcard", nameHint: "classic" }, 1, "png")).toBe(
      "christmas-postcard-classic-001.png",
    );
    expect(buildFilename({ namePrefix: "photo" }, 12, "webp")).toBe("christmas-photo-012.webp");
  });

  it("folds Vietnamese titles to safe ASCII and strips invalid file-system characters", () => {
    expect(slugify("Đêm Giáng sinh ấm áp!")).toBe("dem-giang-sinh-am-ap");
    expect(slugify('a/b\\c:d*e?f"g<h>i|j')).toBe("a-b-c-d-e-f-g-h-i-j");
    expect(slugify("../../etc/passwd")).toBe("etc-passwd");
    expect(slugify("   ")).toBe("");
    expect(slugify("x".repeat(200)).length).toBeLessThanOrEqual(60);
    expect(buildFilename({ namePrefix: "memory", nameHint: "Cây thông Noel" }, 3, "png")).toBe(
      "christmas-memory-cay-thong-noel-003.png",
    );
  });

  it("numbers per group and never produces duplicates, even against existing names", () => {
    const items = [
      { namePrefix: "photobooth" },
      { namePrefix: "photobooth" },
      { namePrefix: "scrapbook", nameHint: "page" },
      { namePrefix: "photobooth" },
    ];
    const names = assignFilenames(items, "png");
    expect(names).toEqual([
      "christmas-photobooth-001.png",
      "christmas-photobooth-002.png",
      "christmas-scrapbook-page-001.png",
      "christmas-photobooth-003.png",
    ]);
    const again = assignFilenames(items, "png", new Set(names));
    expect(new Set([...names, ...again]).size).toBe(names.length + again.length);
    expect(archiveFilename("Winter holidays")).toBe("christmas-winter-holidays.zip");
    expect(archiveFilename("???")).toBe("christmas-export.zip");
  });
});

describe("zip writer", () => {
  function parse(bytes: Uint8Array) {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const eocd = bytes.length - 22;
    expect(view.getUint32(eocd, true)).toBe(0x06054b50);
    const count = view.getUint16(eocd + 10, true);
    let pos = view.getUint32(eocd + 16, true);
    const decoder = new TextDecoder();
    const entries: { name: string; crc: number; data: Uint8Array }[] = [];
    for (let i = 0; i < count; i += 1) {
      expect(view.getUint32(pos, true)).toBe(0x02014b50);
      const crc = view.getUint32(pos + 16, true);
      const size = view.getUint32(pos + 20, true);
      const nameLength = view.getUint16(pos + 28, true);
      const localOffset = view.getUint32(pos + 42, true);
      const name = decoder.decode(bytes.subarray(pos + 46, pos + 46 + nameLength));
      const dataStart =
        localOffset +
        30 +
        view.getUint16(localOffset + 26, true) +
        view.getUint16(localOffset + 28, true);
      entries.push({ name, crc, data: bytes.subarray(dataStart, dataStart + size) });
      pos += 46 + nameLength;
    }
    return entries;
  }

  it("matches the CRC-32 reference value", () => {
    expect(crc32(new TextEncoder().encode("123456789"))).toBe(0xcbf43926);
  });

  it("stores every entry byte-for-byte with correct names, order and checksums", async () => {
    const files = [
      {
        name: "christmas-photo-001.png",
        blob: new Blob([new Uint8Array([137, 80, 78, 71, 1, 2, 3])]),
      },
      { name: "christmas-photo-002.jpg", blob: new Blob([new Uint8Array(1000).fill(7)]) },
      { name: "christmas-memory-đêm.png", blob: new Blob([""]) },
    ];
    const zip = await createZip(files, new Date(2026, 11, 20, 10, 30, 0));
    expect(zip.type).toBe("application/zip");
    const entries = parse(await readBytes(zip));
    expect(entries.map((entry) => entry.name)).toEqual(files.map((file) => file.name));
    for (const [index, entry] of entries.entries()) {
      const original = await readBytes(files[index]!.blob);
      expect(Array.from(entry.data)).toEqual(Array.from(original));
      expect(entry.crc).toBe(crc32(original));
    }
  });

  it("produces a valid empty archive", async () => {
    expect(parse(await readBytes(await createZip([])))).toEqual([]);
  });
});

describe("export queue", () => {
  const task = (key: string, run: QueueTask<string>["run"]): QueueTask<string> => ({ key, run });

  it("never runs more tasks at once than the concurrency limit", async () => {
    let running = 0;
    let peak = 0;
    const tasks = Array.from({ length: 8 }, (_, i) =>
      task(`t${i}`, async () => {
        running += 1;
        peak = Math.max(peak, running);
        await new Promise((resolve) => setTimeout(resolve, 5));
        running -= 1;
        return `r${i}`;
      }),
    );
    const sequential = await runQueue(tasks, { concurrency: 1 });
    expect(peak).toBe(1);
    expect(sequential.every((entry) => entry.status === "done")).toBe(true);
    peak = 0;
    await runQueue(tasks, { concurrency: 3 });
    expect(peak).toBe(3);
  });

  it("keeps successes when some tasks fail, and a retry of only the failures completes the batch", async () => {
    let healthy = false;
    const flaky = task("b", async () => {
      if (!healthy) throw new ExportError("render_failed");
      return "b-ok";
    });
    const tasks = [task("a", async () => "a-ok"), flaky, task("c", async () => "c-ok")];
    const first = await runQueue(tasks);
    expect(first.map((entry) => entry.status)).toEqual(["done", "failed", "done"]);
    expect(first[1]!.error).toBeInstanceOf(ExportError);
    expect(first[0]!.result).toBe("a-ok");

    healthy = true;
    const retried = await runQueue(
      tasks.filter((t) => first.find((e) => e.key === t.key)!.status === "failed"),
    );
    expect(retried).toEqual([{ key: "b", status: "done", result: "b-ok" }]);
  });

  it("cancels queued tasks and passes the abort signal to running ones", async () => {
    const controller = new AbortController();
    const seen: string[] = [];
    const tasks = [
      task(
        "a",
        (signal) =>
          new Promise((_, reject) => {
            signal.addEventListener("abort", () => {
              seen.push("aborted");
              reject(new ExportError("cancelled"));
            });
            controller.abort();
          }),
      ),
      task("b", async () => "never"),
      task("c", async () => "never"),
    ];
    const entries = await runQueue(tasks, { signal: controller.signal });
    expect(seen).toEqual(["aborted"]);
    expect(entries.map((entry) => entry.status)).toEqual(["cancelled", "cancelled", "cancelled"]);
  });

  it("reports every state change", async () => {
    const changes: string[] = [];
    await runQueue([task("a", async () => "x")], {
      onChange: (entry) => changes.push(entry.status),
    });
    expect(changes).toEqual(["running", "done"]);
  });
});

describe("share service", () => {
  const file = () =>
    new File([new Uint8Array([1, 2, 3])], "christmas-photo-001.png", { type: "image/png" });

  function stubNavigator(overrides: Partial<Navigator>) {
    vi.stubGlobal("navigator", { ...overrides });
  }

  it("shares files through the native sheet when the device supports it", async () => {
    const share = vi.fn().mockResolvedValue(undefined);
    stubNavigator({ share, canShare: vi.fn().mockReturnValue(true) });
    expect(getShareSupport([file()])).toEqual({ share: true, files: true });
    expect(await shareFiles([file()], "My card")).toBe("shared");
    expect(share).toHaveBeenCalledWith(expect.objectContaining({ title: "My card" }));
  });

  it("reports unsupported when the Web Share API or file sharing is missing", async () => {
    stubNavigator({});
    expect(getShareSupport([file()])).toEqual({ share: false, files: false });
    expect(await shareFiles([file()])).toBe("unsupported");

    const share = vi.fn();
    stubNavigator({ share, canShare: vi.fn().mockReturnValue(false) });
    expect(await shareFiles([file()])).toBe("unsupported");
    expect(share).not.toHaveBeenCalled();
  });

  it("treats a dismissed share sheet as a cancellation, not an error", async () => {
    stubNavigator({
      share: vi.fn().mockRejectedValue(new DOMException("dismissed", "AbortError")),
      canShare: vi.fn().mockReturnValue(true),
    });
    expect(await shareFiles([file()])).toBe("cancelled");
  });

  it("reports other failures", async () => {
    stubNavigator({
      share: vi.fn().mockRejectedValue(new Error("nope")),
      canShare: vi.fn().mockReturnValue(true),
    });
    expect(await shareFiles([file()])).toBe("failed");
  });

  it("downloads with a safe anchor and revokes the object URL afterwards", () => {
    vi.useFakeTimers();
    const create = vi.fn().mockReturnValue("blob:test");
    const revoke = vi.fn();
    vi.stubGlobal("URL", { createObjectURL: create, revokeObjectURL: revoke });
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});

    downloadBlob(new Blob(["x"]), "christmas-photo-001.png");

    expect(click).toHaveBeenCalledTimes(1);
    expect(document.querySelector("a[download]")).toBeNull(); // anchor removed again
    expect(revoke).not.toHaveBeenCalled();
    vi.advanceTimersByTime(30_000);
    expect(revoke).toHaveBeenCalledWith("blob:test");
  });
});

beforeEach(() => resetFormatSupportCache());
