import { describe, expect, it } from "vitest";
import type { ScrapbookRecord } from "@/domain/models/creative";
import { InMemoryStorageRepository } from "@/infrastructure/repositories/indexedDbStorageRepository";
import {
  MAX_SCRAPBOOK_SLOTS,
  SCRAPBOOK_LAYOUTS,
  SCRAPBOOK_LAYOUT_ORDER,
} from "@/features/scrapbook/domain/scrapbook.layouts";
import {
  ScrapbookValidationError,
  activePhotoIds,
  addDecoration,
  applyScrapbookEdit,
  createScrapbook,
  deleteScrapbook,
  loadScrapbook,
  normalizeScrapbook,
  removeDecoration,
  saveScrapbook,
  setSlotCaption,
  setSlotPhoto,
  swapSlots,
} from "@/features/scrapbook/services/scrapbookService";

describe("scrapbook layouts", () => {
  it("define 3 to 4 slots, stay inside the page and never exceed the fixed slot count", () => {
    for (const id of SCRAPBOOK_LAYOUT_ORDER) {
      const layout = SCRAPBOOK_LAYOUTS[id];
      expect(layout.slotCount).toBeGreaterThanOrEqual(3);
      expect(layout.slotCount).toBeLessThanOrEqual(MAX_SCRAPBOOK_SLOTS);
      expect(layout.slots.length).toBeGreaterThanOrEqual(layout.slotCount);
      expect(layout.anchors.length).toBeGreaterThanOrEqual(3);
      for (const slot of layout.slots) {
        expect(slot.x).toBeGreaterThanOrEqual(0);
        expect(slot.y).toBeGreaterThanOrEqual(0);
        expect(slot.x + slot.w).toBeLessThanOrEqual(1500);
        expect(slot.y + slot.h).toBeLessThanOrEqual(1500);
      }
    }
  });
});

describe("scrapbook service", () => {
  it("creates a scrapbook with a fixed number of slots and saves and reopens it", async () => {
    const repo = new InMemoryStorageRepository();
    const created = await createScrapbook(repo, { title: "Trang mùa đông", photoIds: ["a", "b"] });
    expect(created.slots).toHaveLength(MAX_SCRAPBOOK_SLOTS);
    expect(created.slots.map((s) => s.photoId)).toEqual(["a", "b", null, null]);

    const edited = applyScrapbookEdit(created, {
      layoutId: "hero-trio",
      backgroundId: "forest",
      slots: setSlotCaption(created.slots, 0, "Giáng sinh ấm áp"),
      decorations: addDecoration(created.decorations, "hero-trio", "star"),
    });
    await saveScrapbook(repo, edited);

    const reopened = await loadScrapbook(repo, created.id);
    expect(reopened).toMatchObject({
      title: "Trang mùa đông",
      layoutId: "hero-trio",
      backgroundId: "forest",
    });
    expect(reopened!.slots[0]!.caption).toBe("Giáng sinh ấm áp");
    expect(reopened!.decorations).toHaveLength(1);
    expect((await repo.listScrapbooks())[0]!.id).toBe(created.id);
  });

  it("swaps a photo together with its caption and rejects bad indexes", () => {
    const slots = [
      { photoId: "a", caption: "one" },
      { photoId: "b", caption: "two" },
      { photoId: null, caption: "" },
      { photoId: null, caption: "" },
    ];
    expect(swapSlots(slots, 0, 1).slice(0, 2)).toEqual([
      { photoId: "b", caption: "two" },
      { photoId: "a", caption: "one" },
    ]);
    expect(slots[0]!.photoId).toBe("a"); // input is not mutated
    expect(() => swapSlots(slots, 0, 9)).toThrow(ScrapbookValidationError);
    expect(setSlotPhoto(slots, 2, "c")[2]!.photoId).toBe("c");
    expect(() => setSlotPhoto(slots, -1, "c")).toThrow(ScrapbookValidationError);
  });

  it("validates title and caption lengths", () => {
    const slots = [{ photoId: null, caption: "" }];
    expect(() => setSlotCaption(slots, 0, "x".repeat(81))).toThrow(ScrapbookValidationError);
    expect(setSlotCaption(slots, 0, "x".repeat(80))[0]!.caption).toHaveLength(80);
    const record = {
      id: "s",
      title: "",
      layoutId: "grid-four",
      backgroundId: "cream",
      slots,
      decorations: [],
      createdAt: 1,
      updatedAt: 1,
    } as ScrapbookRecord;
    expect(() => applyScrapbookEdit(record, { title: "x".repeat(81) })).toThrow(
      ScrapbookValidationError,
    );
  });

  it("places decorations on free anchors only and removes them by id", () => {
    let decorations = addDecoration([], "polaroid-pile", "star");
    decorations = addDecoration(decorations, "polaroid-pile", "holly");
    expect(decorations.map((d) => d.anchor)).toEqual([0, 1]);
    decorations = removeDecoration(decorations, decorations[0]!.id);
    expect(addDecoration(decorations, "polaroid-pile", "ornament").map((d) => d.anchor)).toEqual([
      1, 0,
    ]);

    let full = [] as ReturnType<typeof addDecoration>;
    for (let i = 0; i < SCRAPBOOK_LAYOUTS["grid-four"].anchors.length; i += 1) {
      full = addDecoration(full, "grid-four", "snowflake");
    }
    expect(() => addDecoration(full, "grid-four", "star")).toThrow(ScrapbookValidationError);
  });

  it("only reports the photos of the slots the active layout shows", async () => {
    const repo = new InMemoryStorageRepository();
    const created = await createScrapbook(repo, {
      layoutId: "polaroid-pile",
      photoIds: ["a", "b", "c", "d"],
    });
    expect(activePhotoIds(created)).toEqual(["a", "b", "c"]); // pile shows 3; the 4th is kept, not shown
    expect(activePhotoIds({ ...created, layoutId: "grid-four" })).toEqual(["a", "b", "c", "d"]);
  });

  it("repairs damaged or legacy records instead of failing", () => {
    const damaged = normalizeScrapbook({
      id: "x",
      title: 5 as unknown as string,
      layoutId: "nope" as never,
      backgroundId: "cream",
      slots: [{ photoId: 3 as never, caption: undefined as never }],
      decorations: "bad" as never,
      createdAt: 1,
      updatedAt: 1,
    });
    expect(damaged.title).toBe("");
    expect(damaged.layoutId).toBe("polaroid-pile");
    expect(damaged.slots).toHaveLength(MAX_SCRAPBOOK_SLOTS);
    expect(damaged.slots[0]).toEqual({ photoId: null, caption: "" });
    expect(damaged.decorations).toEqual([]);
  });

  it("deleting a scrapbook never deletes photos", async () => {
    const repo = new InMemoryStorageRepository();
    await repo.putPhoto({
      id: "a",
      originalBlob: new Blob(["o"]),
      thumbnailBlob: new Blob(["t"]),
      width: 1,
      height: 1,
      source: "upload",
      createdAt: 1,
    });
    const created = await createScrapbook(repo, { photoIds: ["a"] });
    await deleteScrapbook(repo, created.id);
    expect(await repo.getScrapbook(created.id)).toBeUndefined();
    expect(await repo.getPhoto("a")).toBeDefined();
  });
});
