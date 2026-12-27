import { openDB } from "idb";
import { describe, expect, it } from "vitest";
import type {
  AlbumRecord,
  CreativeProject,
  MemoryItemRecord,
  PhotoAssetRecord,
  PostcardRecord,
  ScrapbookRecord,
} from "@/domain/models/creative";
import { normalizeAlbum, normalizeMemory } from "@/domain/models/normalize";
import { openNoelDatabase } from "@/infrastructure/database/noelDb";
import {
  IndexedDbStorageRepository,
  InMemoryStorageRepository,
} from "@/infrastructure/repositories/indexedDbStorageRepository";
import {
  addPhotosToAlbum,
  AlbumValidationError,
  createAlbum,
  deleteAlbum,
  removePhotosFromAlbum,
  reorderAlbumPhotos,
  setAlbumCover,
  updateAlbum,
} from "@/features/memories/services/albumService";
import {
  createMemory,
  deleteMemory,
  listNormalizedMemories,
  MemoryValidationError,
  setMemoryFavorite,
  updateMemory,
} from "@/features/memories/services/memoryService";
import {
  DEFAULT_MEMORY_FILTERS,
  filterMemories,
  foldText,
  hasActiveFilters,
} from "@/features/memories/services/memoryQuery";
import { countPhotosOnlyUsedByMemory } from "@/features/memories/services/photoReferences";

function blobText(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsText(blob);
  });
}

function makePhoto(id: string, createdAt = 1000): PhotoAssetRecord {
  return {
    id,
    originalBlob: new Blob([`orig-${id}`], { type: "image/webp" }),
    thumbnailBlob: new Blob([`thumb-${id}`], { type: "image/webp" }),
    width: 1440,
    height: 1080,
    source: "camera",
    createdAt,
  };
}

function boothMemory(id: string, photoIds: string[], createdAt: number): MemoryItemRecord {
  const project: CreativeProject = {
    id: `project-${id}`,
    kind: "strip",
    layout: "4",
    frameId: "classic-01",
    filterId: "original",
    backgroundId: "cream",
    slots: photoIds.map((photoAssetId, index) => ({
      slotId: `slot-${index}`,
      photoAssetId,
      cropTransform: { x: 0, y: 0, scale: 1, rotation: 0 },
    })),
    stickers: [],
    texts: [],
    updatedAt: createdAt,
  };
  // A Phase 05 record: none of the Phase 06 fields exist.
  return {
    id,
    title: "Photobooth strip",
    caption: "",
    projectSnapshot: project,
    renderedPreviewBlob: new Blob(["strip"], { type: "image/png" }),
    createdAt,
    updatedAt: createdAt,
  };
}

async function seed(repo: InMemoryStorageRepository, ids: string[]) {
  for (const [index, id] of ids.entries()) await repo.putPhoto(makePhoto(id, 1000 + index));
}

describe("IndexedDB schema v1 -> v2 migration", () => {
  it("adds the new stores without touching existing v1 records and is repeatable", async () => {
    const name = `migration_${crypto.randomUUID()}`;
    const v1 = await openDB(name, 1, {
      upgrade(db) {
        db.createObjectStore("photos", { keyPath: "id" }).createIndex("by-createdAt", "createdAt");
        const memories = db.createObjectStore("memories", { keyPath: "id" });
        memories.createIndex("by-createdAt", "createdAt");
        memories.createIndex("by-albumId", "albumId");
        db.createObjectStore("albums", { keyPath: "id" }).createIndex("by-createdAt", "createdAt");
        db.createObjectStore("drafts", { keyPath: "id" }).createIndex("by-updatedAt", "updatedAt");
      },
    });
    const oldAlbum = { id: "alb-old", name: "Christmas Eve", themeTag: "classic", createdAt: 5 };
    const oldMemory = {
      id: "mem-old",
      title: "Old strip",
      caption: "hi",
      createdAt: 7,
      updatedAt: 7,
    };
    await v1.put("albums", oldAlbum);
    await v1.put("memories", oldMemory);
    expect(v1.objectStoreNames.contains("scrapbooks")).toBe(false);
    v1.close();

    const v2 = await openNoelDatabase(name, 2);
    expect(Array.from(v2.objectStoreNames).sort()).toEqual(
      ["albums", "drafts", "memories", "photos", "postcards", "scrapbooks"].sort(),
    );
    expect(await v2.get("albums", "alb-old")).toEqual(oldAlbum);
    expect(await v2.get("memories", "mem-old")).toEqual(oldMemory);
    v2.close();

    // Re-opening at the same version must be a clean no-op.
    const again = await openNoelDatabase(name, 2);
    expect(await again.get("albums", "alb-old")).toEqual(oldAlbum);
    again.close();
  });

  it("round-trips scrapbooks and postcards through the IndexedDB repository", async () => {
    const db = await openNoelDatabase(`repo_${crypto.randomUUID()}`, 2);
    const repo = new IndexedDbStorageRepository(db);
    const base: Omit<ScrapbookRecord, "id" | "title" | "updatedAt"> = {
      createdAt: 1,
      layoutId: "grid-four",
      backgroundId: "cream",
      decorations: [],
      slots: [],
    };
    await repo.putScrapbook({ ...base, id: "s1", title: "A", updatedAt: 10 });
    await repo.putScrapbook({ ...base, id: "s2", title: "B", updatedAt: 20 });
    expect((await repo.listScrapbooks()).map((s) => s.id)).toEqual(["s2", "s1"]);
    await repo.deleteScrapbook("s2");
    expect(await repo.getScrapbook("s2")).toBeUndefined();

    const postcard: PostcardRecord = {
      id: "p1",
      title: "Hi",
      templateId: "classic",
      orientation: "portrait",
      photoId: null,
      photoTransform: { zoom: 1, offsetX: 0, offsetY: 0 },
      to: "",
      message: "Giáng sinh vui vẻ",
      from: "",
      textAlign: "center",
      fontId: "display",
      textColorId: null,
      decorations: [],
      createdAt: 1,
      updatedAt: 2,
    };
    await repo.putPostcard(postcard);
    expect((await repo.getPostcard("p1"))?.message).toBe("Giáng sinh vui vẻ");
    expect(await repo.listPostcards()).toHaveLength(1);
    db.close();
  });

  it("pages photos newest-first with limit and offset", async () => {
    const db = await openNoelDatabase(`photos_${crypto.randomUUID()}`, 2);
    const repo = new IndexedDbStorageRepository(db);
    for (let i = 1; i <= 5; i += 1) await repo.putPhoto(makePhoto(`p${i}`, i));
    expect((await repo.listPhotos({ limit: 2 })).map((p) => p.id)).toEqual(["p5", "p4"]);
    expect((await repo.listPhotos({ limit: 2, offset: 2 })).map((p) => p.id)).toEqual(["p3", "p2"]);
    expect(await repo.listPhotos({ limit: 5, offset: 9 })).toEqual([]);
    db.close();
  });
});

describe("normalization of pre-Phase-06 records", () => {
  it("derives photo ids and defaults from a Phase 05 memory", () => {
    const normalized = normalizeMemory(boothMemory("m1", ["a", "b", "a"], 10));
    expect(normalized.favorite).toBe(false);
    expect(normalized.photoIds).toEqual(["a", "b"]);
  });

  it("completes a Phase 02 album and survives corrupted fields", () => {
    const album = normalizeAlbum({ id: "x", name: "Old", themeTag: "classic", createdAt: 3 });
    expect(album).toMatchObject({ updatedAt: 3, photoIds: [] });
    const corrupt = normalizeAlbum({
      id: "y",
      themeTag: "classic",
      createdAt: 1,
      photoIds: "nope",
    } as unknown as AlbumRecord);
    expect(corrupt.photoIds).toEqual([]);
    expect(corrupt.name).toBe("");
    const broken = normalizeMemory({ id: "z", createdAt: 1 } as unknown as MemoryItemRecord);
    expect(broken.photoIds).toEqual([]);
  });
});

describe("memory service", () => {
  it("creates, edits, favorites and persists a memory", async () => {
    const repo = new InMemoryStorageRepository();
    await seed(repo, ["a", "b"]);

    const created = await createMemory(repo, {
      title: "  Tree day  ",
      caption: "Lights!",
      photoIds: ["a", "b"],
    });
    expect(created.title).toBe("Tree day");
    expect(created.coverPhotoId).toBe("a");
    expect(created.projectSnapshot.slots).toHaveLength(2);

    await updateMemory(repo, created.id, {
      title: "Tree day 2026",
      caption: "Warm",
      coverPhotoId: "b",
    });
    await setMemoryFavorite(repo, created.id, true);

    const [stored] = await listNormalizedMemories(repo);
    expect(stored).toMatchObject({
      title: "Tree day 2026",
      caption: "Warm",
      favorite: true,
      coverPhotoId: "b",
    });
    expect(await blobText(stored!.coverThumbnailBlob as Blob)).toBe("thumb-b");
    expect(await blobText(stored!.renderedPreviewBlob as Blob)).toBe("thumb-b");
  });

  it("validates input and refuses unknown photos", async () => {
    const repo = new InMemoryStorageRepository();
    await seed(repo, ["a"]);
    await expect(createMemory(repo, { title: " ", photoIds: ["a"] })).rejects.toMatchObject({
      code: "title_required",
    });
    await expect(
      createMemory(repo, { title: "x".repeat(81), photoIds: ["a"] }),
    ).rejects.toMatchObject({ code: "title_too_long" });
    await expect(
      createMemory(repo, { title: "ok", caption: "x".repeat(501), photoIds: ["a"] }),
    ).rejects.toMatchObject({ code: "caption_too_long" });
    await expect(createMemory(repo, { title: "ok", photoIds: [] })).rejects.toMatchObject({
      code: "no_photos",
    });
    await expect(createMemory(repo, { title: "ok", photoIds: ["ghost"] })).rejects.toBeInstanceOf(
      MemoryValidationError,
    );
    expect(await repo.listMemories()).toHaveLength(0);
  });

  it("adds and removes photos and keeps a single memory non-empty", async () => {
    const repo = new InMemoryStorageRepository();
    await seed(repo, ["a", "b", "c"]);
    const memory = await createMemory(repo, {
      title: "m",
      photoIds: ["a", "b"],
      coverPhotoId: "b",
    });

    const withC = await updateMemory(repo, memory.id, { photoIds: ["a", "b", "c"] });
    expect(withC.photoIds).toEqual(["a", "b", "c"]);

    const noCover = await updateMemory(repo, memory.id, { photoIds: ["a", "c"] });
    expect(noCover.coverPhotoId).toBe("a"); // cover removed -> falls back to first photo
    await expect(updateMemory(repo, memory.id, { photoIds: [] })).rejects.toMatchObject({
      code: "no_photos",
    });
    // Removing from a memory never deletes the photo record.
    expect(await repo.getPhoto("b")).toBeDefined();
  });

  it("keeps a photobooth memory's composed preview and its cover separate", async () => {
    const repo = new InMemoryStorageRepository();
    await seed(repo, ["a", "b"]);
    await repo.putMemory(boothMemory("m1", ["a", "b"], 10));

    const updated = await updateMemory(repo, "m1", { coverPhotoId: "b" });
    expect(await blobText(updated.renderedPreviewBlob)).toBe("strip");
    expect(await blobText(updated.coverThumbnailBlob!)).toBe("thumb-b");

    const reset = await updateMemory(repo, "m1", { coverPhotoId: null });
    expect(reset.coverPhotoId).toBeUndefined();
    expect(reset.coverThumbnailBlob).toBeUndefined();
  });

  it("never overwrites the composed image of a Photobooth single-photo memory", async () => {
    const repo = new InMemoryStorageRepository();
    await seed(repo, ["a", "b"]);
    const booth = boothMemory("single-booth", ["a"], 10);
    booth.projectSnapshot = { ...booth.projectSnapshot, kind: "single", layout: "1" };
    await repo.putMemory(booth);
    const snapshotBefore = (await repo.getMemory("single-booth"))!.projectSnapshot;

    // Changing the cover and the photo list must leave the composition and snapshot alone.
    await updateMemory(repo, "single-booth", { coverPhotoId: "a" });
    const afterPhotos = await updateMemory(repo, "single-booth", {
      photoIds: ["a", "b"],
      coverPhotoId: "b",
    });

    expect(await blobText(afterPhotos.renderedPreviewBlob)).toBe("strip");
    expect(await blobText(afterPhotos.coverThumbnailBlob!)).toBe("thumb-b");
    expect(afterPhotos.projectSnapshot).toEqual(snapshotBefore);
    expect(afterPhotos.previewKind).toBeUndefined();

    // Photos can all be removed from a composed memory (the composition remains).
    const emptied = await updateMemory(repo, "single-booth", { photoIds: [] });
    expect(await blobText(emptied.renderedPreviewBlob)).toBe("strip");
  });

  it("marks memories created from library photos as cover-preview memories", async () => {
    const repo = new InMemoryStorageRepository();
    await seed(repo, ["a"]);
    const created = await createMemory(repo, { title: "m", photoIds: ["a"] });
    expect(created.previewKind).toBe("cover");
    await expect(updateMemory(repo, created.id, { photoIds: [] })).rejects.toMatchObject({
      code: "no_photos",
    });
  });

  it("deletes a memory and only the photos nothing else uses", async () => {
    const repo = new InMemoryStorageRepository();
    await seed(repo, ["own", "shared", "inAlbum"]);
    const memory = await createMemory(repo, { title: "m", photoIds: ["own", "shared", "inAlbum"] });
    await createMemory(repo, { title: "other", photoIds: ["shared"] });
    const album = await createAlbum(repo, { name: "Keep" });
    await addPhotosToAlbum(repo, album.id, ["inAlbum"]);

    expect(await countPhotosOnlyUsedByMemory(repo, memory.id)).toBe(1);
    const removed = await deleteMemory(repo, memory.id);

    expect(removed).toEqual(["own"]);
    expect(await repo.getMemory(memory.id)).toBeUndefined();
    expect(await repo.getPhoto("own")).toBeUndefined();
    expect(await repo.getPhoto("shared")).toBeDefined();
    expect(await repo.getPhoto("inAlbum")).toBeDefined();
  });

  it("keeps photos referenced by a postcard, scrapbook or the photobooth draft", async () => {
    const repo = new InMemoryStorageRepository();
    await seed(repo, ["p1", "p2", "p3"]);
    const memory = await createMemory(repo, { title: "m", photoIds: ["p1", "p2", "p3"] });
    await repo.putPostcard({ id: "pc", photoId: "p1", updatedAt: 1 } as never);
    await repo.putScrapbook({
      id: "sb",
      slots: [{ photoId: "p2", caption: "" }],
      updatedAt: 1,
    } as never);
    await repo.putDraft({
      id: "active-photobooth",
      updatedAt: 1,
      project: { slots: [{ photoAssetId: "p3" }] } as never,
    });
    expect(await deleteMemory(repo, memory.id)).toEqual([]);
    expect(await repo.listPhotos()).toHaveLength(3);
  });
});

describe("album service", () => {
  it("creates, renames and validates albums", async () => {
    const repo = new InMemoryStorageRepository();
    const album = await createAlbum(repo, { name: " Eve ", description: "24 Dec" });
    expect(album).toMatchObject({ name: "Eve", description: "24 Dec" });
    const renamed = await updateAlbum(repo, album.id, { name: "Christmas Eve" });
    expect(renamed.name).toBe("Christmas Eve");
    expect(renamed.updatedAt).toBeGreaterThanOrEqual(album.updatedAt!);
    await expect(updateAlbum(repo, album.id, { name: "" })).rejects.toMatchObject({
      code: "name_required",
    });
    await expect(createAlbum(repo, { name: "x".repeat(61) })).rejects.toBeInstanceOf(
      AlbumValidationError,
    );
    await expect(updateAlbum(repo, "missing", { name: "x" })).rejects.toMatchObject({
      code: "album_missing",
    });
  });

  it("adds, removes, reorders photos and manages the cover without duplicating blobs", async () => {
    const repo = new InMemoryStorageRepository();
    await seed(repo, ["a", "b", "c"]);
    const album = await createAlbum(repo, { name: "Trip" });
    expect(album.coverPhotoId).toBeUndefined();

    const withPhotos = await addPhotosToAlbum(repo, album.id, ["a", "b", "b", "c"]);
    expect(withPhotos.photoIds).toEqual(["a", "b", "c"]);
    expect(withPhotos.coverPhotoId).toBe("a");
    await expect(addPhotosToAlbum(repo, album.id, ["ghost"])).rejects.toMatchObject({
      code: "photo_missing",
    });

    const reordered = await reorderAlbumPhotos(repo, album.id, 2, 0);
    expect(reordered.photoIds).toEqual(["c", "a", "b"]);
    await expect(reorderAlbumPhotos(repo, album.id, 0, 9)).rejects.toMatchObject({
      code: "index_out_of_range",
    });

    const covered = await setAlbumCover(repo, album.id, "b");
    expect(covered.coverPhotoId).toBe("b");
    expect(await blobText(covered.coverThumbnailBlob!)).toBe("thumb-b");

    const trimmed = await removePhotosFromAlbum(repo, album.id, ["b"]);
    expect(trimmed.photoIds).toEqual(["c", "a"]);
    expect(trimmed.coverPhotoId).toBe("c"); // cover removed -> first remaining
    expect(await repo.getPhoto("b")).toBeDefined(); // the photo record is untouched

    const empty = await removePhotosFromAlbum(repo, album.id, ["c", "a"]);
    expect(empty.coverPhotoId).toBeUndefined();
    expect(empty.coverThumbnailBlob).toBeUndefined();
  });

  it("deleting an album unassigns its memories and keeps every photo", async () => {
    const repo = new InMemoryStorageRepository();
    await seed(repo, ["a"]);
    const album = await createAlbum(repo, { name: "Temp", photoIds: ["a"] });
    const memory = await createMemory(repo, { title: "m", photoIds: ["a"], albumId: album.id });

    await deleteAlbum(repo, album.id);

    expect(await repo.getAlbum(album.id)).toBeUndefined();
    expect((await repo.getMemory(memory.id))?.albumId).toBeUndefined();
    expect(await repo.getPhoto("a")).toBeDefined();
  });

  it("reads a legacy Phase 02 album through the service layer", async () => {
    const repo = new InMemoryStorageRepository();
    await seed(repo, ["a"]);
    await repo.putAlbum({ id: "old", name: "Legacy", themeTag: "classic", createdAt: 1 });
    const upgraded = await addPhotosToAlbum(repo, "old", ["a"]);
    expect(upgraded.photoIds).toEqual(["a"]);
    expect(upgraded.name).toBe("Legacy");
  });
});

describe("memory search and filters", () => {
  const repoPromise = (async () => {
    const repo = new InMemoryStorageRepository();
    await seed(repo, ["a", "b", "c"]);
    const one = await createMemory(repo, {
      title: "Cây thông Noel",
      caption: "Đèn lung linh",
      photoIds: ["a"],
    });
    const two = await createMemory(repo, {
      title: "Gingerbread",
      caption: "Baking day",
      photoIds: ["b"],
      favorite: true,
    });
    const three = await createMemory(repo, { title: "Eve dinner", photoIds: ["c"] });
    await repo.putMemory({ ...(await repo.getMemory(one.id))!, createdAt: 100, albumId: "alb" });
    await repo.putMemory({ ...(await repo.getMemory(two.id))!, createdAt: 200 });
    await repo.putMemory({ ...(await repo.getMemory(three.id))!, createdAt: 300 });
    return listNormalizedMemories(repo);
  })();

  it("searches titles and captions, ignoring case and Vietnamese diacritics", async () => {
    const all = await repoPromise;
    const titles = (query: string) =>
      filterMemories(all, { ...DEFAULT_MEMORY_FILTERS, query }).map((m) => m.title);
    expect(titles("cay thong")).toEqual(["Cây thông Noel"]);
    expect(titles("ĐÈN")).toEqual(["Cây thông Noel"]);
    expect(titles("baking")).toEqual(["Gingerbread"]);
    expect(titles("zzz")).toEqual([]);
    expect(foldText("Đường Ăn")).toBe("duong an");
  });

  it("filters by album and favorites, sorts, and reports active filters", async () => {
    const all = await repoPromise;
    expect(
      filterMemories(all, { ...DEFAULT_MEMORY_FILTERS, albumId: "alb" }).map((m) => m.title),
    ).toEqual(["Cây thông Noel"]);
    expect(filterMemories(all, { ...DEFAULT_MEMORY_FILTERS, albumId: "none" })).toHaveLength(2);
    expect(
      filterMemories(all, { ...DEFAULT_MEMORY_FILTERS, favoritesOnly: true }).map((m) => m.title),
    ).toEqual(["Gingerbread"]);
    expect(filterMemories(all, DEFAULT_MEMORY_FILTERS).map((m) => m.createdAt)).toEqual([
      300, 200, 100,
    ]);
    expect(
      filterMemories(all, { ...DEFAULT_MEMORY_FILTERS, sort: "oldest" }).map((m) => m.createdAt),
    ).toEqual([100, 200, 300]);
    expect(hasActiveFilters(DEFAULT_MEMORY_FILTERS)).toBe(false);
    expect(hasActiveFilters({ ...DEFAULT_MEMORY_FILTERS, favoritesOnly: true })).toBe(true);
  });
});
