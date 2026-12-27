import { openDB } from "idb";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { FrameRecord, PhotoAssetRecord, PostcardRecord } from "@/domain/models/creative";
import { openNoelDatabase } from "@/infrastructure/database/noelDb";
import {
  IndexedDbStorageRepository,
  InMemoryStorageRepository,
} from "@/infrastructure/repositories/indexedDbStorageRepository";
import {
  WorkError,
  createFrame,
  createPostcard,
  duplicateWork,
  frameStore,
  postcardStore,
  renameWork,
} from "@/features/shared/artwork/workService";
import { createMemory, deleteMemory } from "@/features/memories/services/memoryService";
import { countPhotosOnlyUsedByMemory } from "@/features/memories/services/photoReferences";
import { POSTCARD_SIZE, POSTCARD_TEMPLATES } from "@/features/postcards/templates";
import { drawPostcard } from "@/features/postcards/render";
import {
  FRAME_CATEGORIES,
  FRAME_DESIGNS,
  FRAME_ORIENTATIONS,
  FRAME_SIZE,
} from "@/features/frames/frames";
import { drawFrame, photoArea } from "@/features/frames/render";
import type { Rect } from "@/features/shared/canvas/canvasKit";

const THEMES = ["classic", "cozy", "midnight", "pink", "snowy", "vintage"];

/** Records text and images drawn; text width is proportional to the font size. */
function fakeContext() {
  const texts: string[] = [];
  const images: unknown[][] = [];
  const state: Record<string, unknown> = { font: "400 10px sans" };
  const ctx = new Proxy(state, {
    get(target, key: string) {
      if (key === "fillText") return (text: string) => texts.push(text);
      if (key === "drawImage") return (...args: unknown[]) => images.push(args);
      if (key === "measureText") {
        return (text: string) => ({
          width: text.length * parseFloat(/([\d.]+)px/.exec(String(target.font))![1]!) * 0.5,
        });
      }
      if (key === "createLinearGradient") return () => ({ addColorStop: vi.fn() });
      return key in target ? target[key] : vi.fn();
    },
  }) as unknown as CanvasRenderingContext2D;
  return { ctx, texts, images };
}

const image = { source: {} as CanvasImageSource, width: 800, height: 600, close: vi.fn() };
const photo = (id: string): PhotoAssetRecord => ({
  id,
  originalBlob: new Blob(["o"]),
  thumbnailBlob: new Blob(["t"]),
  width: 800,
  height: 600,
  source: "upload",
  createdAt: 1,
});
const overlaps = (a: Rect, b: Rect) =>
  a.x < b.x + b.w - 1e-9 &&
  b.x < a.x + a.w - 1e-9 &&
  a.y < b.y + b.h - 1e-9 &&
  b.y < a.y + a.h - 1e-9;

afterEach(() => vi.restoreAllMocks());

describe("postcard templates", () => {
  it("offers the six Christmas concepts, each with its own look", () => {
    expect(POSTCARD_TEMPLATES.map((t) => t.id).sort()).toEqual(THEMES);
    const looks = new Set(
      POSTCARD_TEMPLATES.map((t) =>
        JSON.stringify([t.backgrounds, t.overlay, t.photo, t.ornaments]),
      ),
    );
    expect(looks.size).toBe(6);
  });

  it("keeps every region on the card, with no text region over the photo or another text region", () => {
    for (const template of POSTCARD_TEMPLATES) {
      for (const orientation of ["portrait", "landscape"] as const) {
        const regions = Object.entries(template.layout[orientation]);
        for (const [name, rect] of regions) {
          expect(
            rect.x >= 0 && rect.y >= 0 && rect.x + rect.w <= 1 && rect.y + rect.h <= 1,
            `${template.id} ${name}`,
          ).toBe(true);
        }
        for (let i = 0; i < regions.length; i += 1) {
          for (let j = i + 1; j < regions.length; j += 1) {
            expect(
              overlaps(regions[i]![1], regions[j]![1]),
              `${template.id} ${orientation} ${regions[i]![0]}/${regions[j]![0]}`,
            ).toBe(false);
          }
        }
      }
    }
  });
});

describe("frame designs", () => {
  it("has six designs in the three collections with a usable photo window in every shape", () => {
    expect(FRAME_DESIGNS.map((d) => d.id).sort()).toEqual(THEMES);
    expect(new Set(FRAME_DESIGNS.map((d) => d.category))).toEqual(new Set(FRAME_CATEGORIES));
    for (const design of FRAME_DESIGNS) {
      for (const orientation of FRAME_ORIENTATIONS) {
        const { width, height } = FRAME_SIZE[orientation];
        const area = photoArea(design, width, height);
        expect(area.w).toBeGreaterThan(width * 0.6);
        expect(area.h).toBeGreaterThan(height * 0.55);
        expect(area.y + area.h).toBeLessThan(height);
      }
    }
  });
});

describe("rendering", () => {
  it("draws Vietnamese text unchanged, the photo once, and reports text that cannot fit", async () => {
    const repo = new InMemoryStorageRepository();
    const base = await createPostcard(repo, { templateId: "snowy", orientation: "portrait" });
    const card: PostcardRecord = {
      ...base,
      greeting: "Giáng sinh",
      to: "Mẹ yêu",
      message: "Chúc cả nhà ấm áp",
      from: "Con",
    };
    const size = POSTCARD_SIZE.portrait;
    const { ctx, texts, images } = fakeContext();
    expect(drawPostcard(ctx, card, image, size.width, size.height).overflow).toEqual([]);
    expect(texts.join(" ")).toContain("Giáng sinh");
    expect(texts.join(" ")).toContain("Mẹ yêu");
    expect(images).toHaveLength(1);

    const long = drawPostcard(
      fakeContext().ctx,
      { ...card, message: "rất dài ".repeat(400) },
      image,
      size.width,
      size.height,
    );
    expect(long.overflow).toEqual(["message"]);
  });

  it("draws a placeholder rather than failing without a photo, for every template and frame", async () => {
    const repo = new InMemoryStorageRepository();
    for (const template of POSTCARD_TEMPLATES) {
      const card = await createPostcard(repo, {
        templateId: template.id,
        orientation: "landscape",
      });
      const { ctx, images } = fakeContext();
      expect(() => drawPostcard(ctx, card, null, 1800, 1200)).not.toThrow();
      expect(images).toHaveLength(0);
    }
    for (const design of FRAME_DESIGNS) {
      const frame = await createFrame(repo, { frameId: design.id, orientation: "square" });
      const { ctx, texts } = fakeContext();
      expect(drawFrame(ctx, { ...frame, caption: "Đêm an lành" }, image, 1400, 1400)).toBe(true);
      expect(texts).toContain("Đêm an lành");
    }
  });
});

describe("saved postcards and framed photos", () => {
  it("creates, renames, duplicates by reference and deletes without touching photos", async () => {
    const repo = new InMemoryStorageRepository();
    await repo.putPhoto(photo("p"));
    const store = frameStore(repo);
    const frame = await createFrame(repo, {
      frameId: "cozy",
      orientation: "portrait",
      photoId: "p",
    });
    await renameWork(store, frame.id, "  Bếp ấm  ");
    const copy = await duplicateWork(store, frame.id, "Copy");
    expect((await store.get(frame.id))!.title).toBe("Bếp ấm");
    expect(copy).toMatchObject({ frameId: "cozy", photoId: "p", title: "Copy" });
    expect(copy.id).not.toBe(frame.id);
    expect(await repo.listPhotos()).toHaveLength(1);
    await store.remove(copy.id);
    expect(await store.list()).toHaveLength(1);
    await expect(renameWork(store, "gone", "x")).rejects.toMatchObject({ code: "missing" });
    await expect(renameWork(postcardStore(repo), "x", "y".repeat(81))).rejects.toBeInstanceOf(
      WorkError,
    );
  });

  it("keeps a photo used by a framed photo or postcard when its memory is deleted", async () => {
    const repo = new InMemoryStorageRepository();
    for (const id of ["framed", "carded", "own"]) await repo.putPhoto(photo(id));
    const memory = await createMemory(repo, { title: "m", photoIds: ["framed", "carded", "own"] });
    await createFrame(repo, { frameId: "classic", orientation: "square", photoId: "framed" });
    await createPostcard(repo, {
      templateId: "classic",
      orientation: "portrait",
      photoId: "carded",
    });
    expect(await countPhotosOnlyUsedByMemory(repo, memory.id)).toBe(1);
    expect(await deleteMemory(repo, memory.id)).toEqual(["own"]);
    expect(await repo.getPhoto("framed")).toBeDefined();
    expect(await repo.getPhoto("carded")).toBeDefined();
  });
});

describe("schema v2 -> v3", () => {
  it("adds the frames store and keeps postcards written under v2", async () => {
    const name = `v3_${crypto.randomUUID()}`;
    const v2 = await openNoelDatabase(name, 2);
    expect(v2.objectStoreNames.contains("frames")).toBe(false);
    await v2.put("postcards", { id: "old", title: "Old", updatedAt: 1 } as PostcardRecord);
    v2.close();

    const v3 = await openNoelDatabase(name, 3);
    expect(v3.objectStoreNames.contains("frames")).toBe(true);
    expect(await v3.get("postcards", "old")).toEqual({ id: "old", title: "Old", updatedAt: 1 });
    const repo = new IndexedDbStorageRepository(v3);
    await repo.putFrame({ id: "f", updatedAt: 2, caption: "Ấm" } as FrameRecord);
    expect((await repo.listFrames()).map((f) => f.id)).toEqual(["f"]);
    await repo.deleteFrame("f");
    expect(await repo.getFrame("f")).toBeUndefined();
    v3.close();
    // A raw handle confirms the version actually stored.
    const raw = await openDB(name);
    expect(raw.version).toBe(3);
    raw.close();
  });
});
