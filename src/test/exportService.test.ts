import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { PhotoAssetRecord } from "@/domain/models/creative";
import { InMemoryStorageRepository } from "@/infrastructure/repositories/indexedDbStorageRepository";
import { ExportError, type ExportSettings } from "@/features/export/domain/export.types";
import { exportItem, runExportBatch } from "@/features/export/services/ExportService";
import {
  expandGroup,
  listExportCompositions,
  listExportGroups,
  listExportScrapbooks,
} from "@/features/export/services/exportSources";
import { createScrapbook, saveScrapbook } from "@/features/scrapbook/services/scrapbookService";
import { createAlbum, addPhotosToAlbum } from "@/features/memories/services/albumService";

const decodeImage = vi.fn();
const drawScrapbook = vi.fn();
const prepareScrapbookFonts = vi.fn();

vi.mock("@/features/shared/canvas/canvasKit", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/features/shared/canvas/canvasKit")>()),
  decodeImage: (...args: unknown[]) => decodeImage(...args),
}));
vi.mock("@/features/scrapbook/services/ScrapbookRenderer", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/features/scrapbook/services/ScrapbookRenderer")>()),
  drawScrapbook: (...args: unknown[]) => drawScrapbook(...args),
  prepareScrapbookFonts: (...args: unknown[]) => prepareScrapbookFonts(...args),
}));

const ALL_SUPPORTED = { png: true, jpeg: true, webp: true };
const settings = (over: Partial<ExportSettings> = {}): ExportSettings => ({
  format: "jpeg",
  quality: 0.8,
  size: "full",
  ...over,
});

let canvases: HTMLCanvasElement[];
let ctx: Record<string, unknown>;
let encoderOutput: (mime: string) => Blob | null;

function photo(id: string, createdAt = 1): PhotoAssetRecord {
  return {
    id,
    originalBlob: new Blob([`orig-${id}`], { type: "image/webp" }),
    thumbnailBlob: new Blob(["t"], { type: "image/webp" }),
    width: 3000,
    height: 2000,
    source: "camera",
    createdAt,
  };
}

function decoded(width: number, height: number) {
  const close = vi.fn();
  decodeImage.mockResolvedValue({ source: {}, width, height, close });
  return close;
}

beforeEach(() => {
  canvases = [];
  ctx = {
    fillStyle: "",
    fillRect: vi.fn(),
    drawImage: vi.fn(),
    imageSmoothingEnabled: false,
    imageSmoothingQuality: "low",
  };
  encoderOutput = (mime) => new Blob(["encoded"], { type: mime });
  const realCreate = document.createElement.bind(document);
  vi.spyOn(document, "createElement").mockImplementation(((tag: string) => {
    const element = realCreate(tag);
    if (tag === "canvas") canvases.push(element as HTMLCanvasElement);
    return element;
  }) as typeof document.createElement);
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(
    () => ctx as unknown as CanvasRenderingContext2D,
  );
  vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation(function (
    cb: BlobCallback,
    mime?: string,
  ) {
    cb(encoderOutput(mime ?? "image/png"));
  } as never);
  prepareScrapbookFonts.mockResolvedValue(true);
});

afterEach(() => {
  vi.restoreAllMocks();
  decodeImage.mockReset();
  drawScrapbook.mockReset();
  prepareScrapbookFonts.mockReset();
});

async function seededPhoto(id = "p1") {
  const repo = new InMemoryStorageRepository();
  await repo.putPhoto(photo(id));
  const item = (await import("@/features/export/services/exportSources")).listExportPhotos;
  const [exportItemRef] = await item(repo, () => "Photo");
  return { repo, item: exportItemRef! };
}

describe("exportItem", () => {
  it("exports a photo in the requested format within the approved desktop bound and cleans up", async () => {
    const { repo, item } = await seededPhoto();
    const close = decoded(3000, 2000);
    const stages: string[] = [];

    const result = await exportItem(item, settings(), {
      repo,
      isMobile: false,
      support: ALL_SUPPORTED,
      onProgress: (p) => stages.push(p.stage),
    });

    expect(result).toMatchObject({ mimeType: "image/jpeg", width: 2400, height: 1600 });
    expect(result.bytes).toBe(result.blob.size);
    expect(stages).toEqual(["preparing", "rendering", "encoding", "done"]);
    expect(ctx.fillRect).toHaveBeenCalledWith(0, 0, 2400, 1600); // JPEG is composited on white
    expect(close).toHaveBeenCalledTimes(1); // decoded bitmap released
    expect(canvases[0]!.width).toBe(0); // pixel buffer released
  });

  it("applies the mobile bound and the medium/small presets, and never exceeds the cap", async () => {
    const { repo, item } = await seededPhoto();
    decoded(3000, 2000);
    expect(
      await exportItem(item, settings(), { repo, isMobile: true, support: ALL_SUPPORTED }),
    ).toMatchObject({ width: 1920, height: 1280 });
    expect(
      await exportItem(item, settings({ size: "medium" }), {
        repo,
        isMobile: false,
        support: ALL_SUPPORTED,
      }),
    ).toMatchObject({ width: 1600 });
    expect(
      await exportItem(item, settings({ size: "small" }), {
        repo,
        isMobile: false,
        support: ALL_SUPPORTED,
      }),
    ).toMatchObject({ width: 1080 });
    // An override can only shrink the output, never raise it above the cap.
    expect(
      await exportItem(item, settings(), {
        repo,
        isMobile: true,
        support: ALL_SUPPORTED,
        longEdgeOverride: 9000,
      }),
    ).toMatchObject({ width: 1920 });
  });

  it("never enlarges a small source", async () => {
    const { repo, item } = await seededPhoto();
    decoded(800, 600);
    expect(
      await exportItem(item, settings(), { repo, isMobile: false, support: ALL_SUPPORTED }),
    ).toMatchObject({ width: 800, height: 600 });
  });

  it("delivers a PNG that already fits unchanged instead of re-encoding it", async () => {
    const repo = new InMemoryStorageRepository();
    const strip = new Blob(["png-strip"], { type: "image/png" });
    await repo.putMemory({
      id: "m1",
      title: "Strip",
      caption: "",
      projectSnapshot: { id: "pr", kind: "strip", layout: "4", slots: [] } as never,
      renderedPreviewBlob: strip,
      createdAt: 5,
      updatedAt: 5,
    });
    const [item] = await listExportCompositions(repo);
    expect(item).toMatchObject({ kind: "composition", namePrefix: "photobooth-strip" });
    decoded(1349, 2400);

    const result = await exportItem(item!, settings({ format: "png" }), {
      repo,
      isMobile: false,
      support: ALL_SUPPORTED,
    });

    expect(result.passthrough).toBe(true);
    expect(result.blob).toBe(strip);
    expect(canvases).toHaveLength(0);
  });

  it("lists a Photobooth single-photo composition but not a memory created from library photos", async () => {
    const repo = new InMemoryStorageRepository();
    await repo.putMemory({
      id: "booth-single",
      title: "Booth single",
      caption: "",
      projectSnapshot: { id: "pr", kind: "single", layout: "1", slots: [] } as never,
      renderedPreviewBlob: new Blob(["composed"], { type: "image/png" }), // no previewKind: Phase 05 record
      createdAt: 9,
      updatedAt: 9,
    });
    await repo.putMemory({
      id: "library",
      title: "From library",
      caption: "",
      projectSnapshot: { id: "pr2", kind: "single", layout: "1", slots: [] } as never,
      renderedPreviewBlob: new Blob(["thumb"], { type: "image/webp" }),
      previewKind: "cover",
      createdAt: 8,
      updatedAt: 8,
    });
    const items = await listExportCompositions(repo);
    expect(items.map((item) => item.id)).toEqual(["booth-single"]);
    expect(items[0]).toMatchObject({ namePrefix: "photobooth-single" });
  });

  it("downscales a stored composition larger than the cap instead of passing it through", async () => {
    const repo = new InMemoryStorageRepository();
    await repo.putMemory({
      id: "m1",
      title: "Big strip",
      caption: "",
      projectSnapshot: { id: "pr", kind: "strip", layout: "4", slots: [] } as never,
      renderedPreviewBlob: new Blob(["png"], { type: "image/png" }),
      createdAt: 5,
      updatedAt: 5,
    });
    const [item] = await listExportCompositions(repo);
    decoded(1349, 4096); // a Phase 05 working master taller than the approved bound
    const result = await exportItem(item!, settings({ format: "png" }), {
      repo,
      isMobile: false,
      support: ALL_SUPPORTED,
    });
    expect(result.passthrough).toBeUndefined();
    expect(result).toMatchObject({ height: 2400, width: 790 });
  });

  it("rejects an unsupported format before touching any data", async () => {
    const { repo, item } = await seededPhoto();
    const spy = vi.spyOn(repo, "getPhoto");
    await expect(
      exportItem(item, settings({ format: "webp" }), {
        repo,
        support: { png: true, jpeg: true, webp: false },
      }),
    ).rejects.toMatchObject({ code: "unsupported_format" });
    expect(spy).not.toHaveBeenCalled();
    expect(decodeImage).not.toHaveBeenCalled();
  });

  it("fails with encode_failed but still releases everything", async () => {
    const { repo, item } = await seededPhoto();
    const close = decoded(3000, 2000);
    encoderOutput = () => null;
    await expect(
      exportItem(item, settings(), { repo, isMobile: false, support: ALL_SUPPORTED }),
    ).rejects.toMatchObject({ code: "encode_failed" });
    expect(close).toHaveBeenCalledTimes(1);
    expect(canvases[0]!.width).toBe(0);
  });

  it("does not silently convert when the browser returns a different format", async () => {
    const { repo, item } = await seededPhoto();
    decoded(3000, 2000);
    encoderOutput = () => new Blob(["x"], { type: "image/png" });
    await expect(
      exportItem(item, settings({ format: "webp" }), {
        repo,
        isMobile: false,
        support: ALL_SUPPORTED,
      }),
    ).rejects.toMatchObject({ code: "unsupported_format" });
  });

  it("reports invalid and missing sources with distinct errors", async () => {
    const { repo, item } = await seededPhoto();
    decodeImage.mockRejectedValue(new Error("bad image"));
    await expect(
      exportItem(item, settings(), { repo, support: ALL_SUPPORTED }),
    ).rejects.toMatchObject({ code: "source_invalid" });

    const close = decoded(20000, 20000); // 400 MP: refused rather than decoded into memory
    await expect(
      exportItem(item, settings(), { repo, support: ALL_SUPPORTED }),
    ).rejects.toMatchObject({ code: "source_invalid" });
    expect(close).toHaveBeenCalled();

    await expect(
      exportItem({ ...item, key: "photo:gone", id: "gone" }, settings(), {
        repo,
        support: ALL_SUPPORTED,
      }),
    ).rejects.toMatchObject({ code: "source_missing" });
    await expect(
      exportItem({ ...item, kind: "scrapbook", id: "none" }, settings(), {
        repo,
        support: ALL_SUPPORTED,
      }),
    ).rejects.toMatchObject({ code: "source_missing" });
    await expect(
      exportItem({ ...item, kind: "composition", id: "none" }, settings(), {
        repo,
        support: ALL_SUPPORTED,
      }),
    ).rejects.toMatchObject({ code: "source_missing" });
  });

  it("can be cancelled before it starts and while it runs, releasing resources", async () => {
    const { repo, item } = await seededPhoto();
    const early = new AbortController();
    early.abort();
    await expect(
      exportItem(item, settings(), { repo, support: ALL_SUPPORTED, signal: early.signal }),
    ).rejects.toMatchObject({ code: "cancelled" });

    const close = decoded(3000, 2000);
    const late = new AbortController();
    await expect(
      exportItem(item, settings(), {
        repo,
        isMobile: false,
        support: ALL_SUPPORTED,
        signal: late.signal,
        onProgress: (p) => {
          if (p.stage === "encoding") late.abort();
        },
      }),
    ).rejects.toBeInstanceOf(ExportError);
    expect(close).toHaveBeenCalled();
    expect(canvases[0]!.width).toBe(0);
  });
});

describe("scrapbook and composition sources", () => {
  it("renders a scrapbook page square at the target size through the scrapbook renderer", async () => {
    const repo = new InMemoryStorageRepository();
    await repo.putPhoto(photo("p1"));
    const created = await createScrapbook(repo, { title: "Đêm Giáng sinh", photoIds: ["p1"] });
    await saveScrapbook(repo, {
      ...created,
      slots: created.slots.map((s, i) => (i === 0 ? { ...s, caption: "Ấm áp" } : s)),
    });
    const [item] = await listExportScrapbooks(repo);
    expect(item).toMatchObject({
      kind: "scrapbook",
      namePrefix: "scrapbook",
      nameHint: "Đêm Giáng sinh",
    });
    decoded(2560, 1920);

    const result = await exportItem(item!, settings({ format: "png" }), {
      repo,
      isMobile: false,
      support: ALL_SUPPORTED,
    });

    expect(result).toMatchObject({ width: 2400, height: 2400 });
    expect(drawScrapbook).toHaveBeenCalledTimes(1);
    const [, record, images, scale] = drawScrapbook.mock.calls[0]!;
    expect(record.title).toBe("Đêm Giáng sinh");
    expect((images as Map<string, unknown>).has("p1")).toBe(true);
    expect(scale).toBeCloseTo(2400 / 1500, 5);
    expect(result.fontsFallback).toBeUndefined();
  });

  it("flags a font fallback when Vietnamese captions could not use the web font", async () => {
    const repo = new InMemoryStorageRepository();
    const created = await createScrapbook(repo, { title: "x" });
    await saveScrapbook(repo, {
      ...created,
      slots: created.slots.map((s, i) => (i === 0 ? { ...s, caption: "Giáng sinh" } : s)),
    });
    const [item] = await listExportScrapbooks(repo);
    prepareScrapbookFonts.mockResolvedValue(false);
    const result = await exportItem(item!, settings({ format: "png" }), {
      repo,
      isMobile: true,
      support: ALL_SUPPORTED,
    });
    expect(result).toMatchObject({ width: 1920, fontsFallback: true });
  });
});

describe("batch export", () => {
  async function library(ids: string[]) {
    const repo = new InMemoryStorageRepository();
    for (const [index, id] of ids.entries()) await repo.putPhoto(photo(id, index + 1));
    const { listExportPhotos } = await import("@/features/export/services/exportSources");
    const items = (await listExportPhotos(repo, () => "Photo")).reverse(); // oldest first
    return { repo, items };
  }

  it("exports several items with sequential unique file names", async () => {
    const { repo, items } = await library(["a", "b", "c"]);
    decoded(3000, 2000);
    const entries = await runExportBatch(items, settings({ format: "png" }), {
      repo,
      isMobile: false,
      support: ALL_SUPPORTED,
    });
    expect(entries.map((e) => e.status)).toEqual(["done", "done", "done"]);
    expect(entries.map((e) => e.filename)).toEqual([
      "christmas-photobooth-001.png",
      "christmas-photobooth-002.png",
      "christmas-photobooth-003.png",
    ]);
  });

  it("keeps finished files when one item fails, and a retry reuses the same names", async () => {
    const { repo, items } = await library(["a", "b", "c"]);
    decoded(3000, 2000);
    await repo.deletePhoto("b"); // b becomes unreadable
    const first = await runExportBatch(items, settings(), {
      repo,
      isMobile: false,
      support: ALL_SUPPORTED,
    });
    expect(first.map((e) => e.status)).toEqual(["done", "failed", "done"]);
    expect(first[1]!.error).toMatchObject({ code: "source_missing" });
    expect(first[0]!.result).toBeDefined();
    expect(first[2]!.result).toBeDefined();

    await repo.putPhoto(photo("b", 2)); // the problem is fixed
    const failed = first.filter((e) => e.status === "failed");
    const retried = await runExportBatch(
      failed.map((e) => e.item),
      settings(),
      {
        repo,
        isMobile: false,
        support: ALL_SUPPORTED,
        filenames: new Map(failed.map((e) => [e.item.key, e.filename])),
      },
    );
    expect(retried[0]).toMatchObject({ status: "done", filename: first[1]!.filename });
  });

  it("limits how many items render at once", async () => {
    const { repo, items } = await library(["a", "b", "c", "d", "e", "f"]);
    let running = 0;
    let peak = 0;
    decodeImage.mockImplementation(async () => {
      running += 1;
      peak = Math.max(peak, running);
      await new Promise((resolve) => setTimeout(resolve, 5));
      running -= 1;
      return { source: {}, width: 1000, height: 800, close: vi.fn() };
    });
    await runExportBatch(items, settings(), { repo, isMobile: true, support: ALL_SUPPORTED });
    expect(peak).toBe(1); // phones render one at a time
    peak = 0;
    await runExportBatch(items, settings(), { repo, isMobile: false, support: ALL_SUPPORTED });
    expect(peak).toBe(2);
    peak = 0;
    await runExportBatch(items, settings(), {
      repo,
      isMobile: false,
      support: ALL_SUPPORTED,
      concurrency: 3,
    });
    expect(peak).toBe(3);
  });

  it("cancels the remaining items but keeps what already finished", async () => {
    const { repo, items } = await library(["a", "b", "c", "d"]);
    const controller = new AbortController();
    decodeImage.mockImplementation(async () => {
      return { source: {}, width: 1000, height: 800, close: vi.fn() };
    });
    const entries = await runExportBatch(items, settings(), {
      repo,
      isMobile: true,
      support: ALL_SUPPORTED,
      signal: controller.signal,
      onChange: (entry) => {
        if (entry.status === "done" && entry.item.key === items[1]!.key) controller.abort();
      },
    });
    expect(entries.map((e) => e.status)).toEqual(["done", "done", "cancelled", "cancelled"]);
    expect(entries[0]!.result).toBeDefined();
  });
});

describe("postcard and framed photo sources", () => {
  async function artworks() {
    const repo = new InMemoryStorageRepository();
    await repo.putPhoto(photo("p1"));
    const { createPostcard, createFrame } = await import("@/features/shared/artwork/workService");
    const card = await createPostcard(repo, {
      templateId: "classic",
      orientation: "portrait",
      photoId: "p1",
    });
    const framed = await createFrame(repo, {
      frameId: "midnight",
      orientation: "landscape",
      photoId: "p1",
    });
    const empty = await createFrame(repo, { frameId: "pink", orientation: "square" });
    const sources = await import("@/features/export/services/exportSources");
    const [postcard] = await sources.listExportPostcards(repo);
    const frames = await sources.listExportFrames(repo);
    return {
      repo,
      postcard: postcard!,
      framed: frames.find((f) => f.id === framed.id)!,
      empty: frames.find((f) => f.id === empty.id)!,
      card,
    };
  }

  /** A context that accepts any drawing call. */
  function permissiveContext() {
    ctx = new Proxy({ font: "10px x" } as Record<string, unknown>, {
      get: (target, key: string) => {
        if (key === "measureText") return () => ({ width: 1 });
        if (key === "createLinearGradient") return () => ({ addColorStop: vi.fn() });
        return key in target ? target[key] : vi.fn();
      },
    });
  }

  it("renders both at the approved size keeping their shape, and names them safely", async () => {
    const { repo, postcard, framed } = await artworks();
    permissiveContext();
    decoded(800, 600);
    const options = { repo, isMobile: false, support: ALL_SUPPORTED };
    expect(await exportItem(postcard, settings(), options)).toMatchObject({
      width: 1600,
      height: 2400,
    });
    expect(await exportItem(framed, settings(), options)).toMatchObject({
      width: 2400,
      height: 1920,
    });
    expect(await exportItem(postcard, settings(), { ...options, isMobile: true })).toMatchObject({
      width: 1280,
      height: 1920,
    });
    const { assignFilenames } = await import("@/features/export/services/filenames");
    expect(assignFilenames([postcard, framed], "png")).toEqual([
      "christmas-postcard-classic-001.png",
      "christmas-frame-midnight-001.png",
    ]);
  });

  it("asks for a photo, reports a lost photo, and keeps the rest of a mixed batch", async () => {
    const { repo, postcard, framed, empty } = await artworks();
    permissiveContext();
    decoded(800, 600);
    const entries = await runExportBatch([postcard, empty, framed], settings(), {
      repo,
      isMobile: true,
      support: ALL_SUPPORTED,
    });
    expect(entries.map((e) => e.status)).toEqual(["done", "failed", "done"]);
    expect(entries[1]!.error).toMatchObject({ code: "photo_required" });
    await repo.deletePhoto("p1");
    await expect(
      exportItem(postcard, settings(), { repo, support: ALL_SUPPORTED }),
    ).rejects.toMatchObject({ code: "source_missing" });
    expect(await repo.listPostcards()).toHaveLength(1); // exporting never changes the document
  });
});

describe("album and memory groups", () => {
  it("expands an album in its stored order with meaningful, safe file names", async () => {
    const repo = new InMemoryStorageRepository();
    for (const id of ["p1", "p2", "p3"]) await repo.putPhoto(photo(id));
    const album = await createAlbum(repo, { name: "Mùa đông ấm" });
    await addPhotosToAlbum(repo, album.id, ["p3", "p1", "p2"]);

    const groups = await listExportGroups(repo);
    expect(groups).toHaveLength(1);
    const items = expandGroup(groups[0]!, (i) => `Photo ${i + 1}`);

    expect(items.map((i) => i.id)).toEqual(["p3", "p1", "p2"]);
    const { assignFilenames } = await import("@/features/export/services/filenames");
    expect(assignFilenames(items, "jpeg")).toEqual([
      "christmas-album-mua-dong-am-001.jpg",
      "christmas-album-mua-dong-am-002.jpg",
      "christmas-album-mua-dong-am-003.jpg",
    ]);
  });

  it("skips empty albums and memories with no photos", async () => {
    const repo = new InMemoryStorageRepository();
    await createAlbum(repo, { name: "Empty" });
    expect(await listExportGroups(repo)).toEqual([]);
  });
});
