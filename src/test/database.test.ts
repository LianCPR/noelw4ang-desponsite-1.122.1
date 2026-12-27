import { describe, expect, it, vi } from "vitest";
import { openNoelDatabase } from "@/infrastructure/database/noelDb";
import { initializeStorage } from "@/infrastructure/storage/storageBootstrap";

describe("IndexedDB & Storage fallback", () => {
  it("initializes noelw4ang_db with all 4 required object stores", async () => {
    const db = await openNoelDatabase("test_noelw4ang_db", 1);
    expect(db.objectStoreNames.contains("photos")).toBe(true);
    expect(db.objectStoreNames.contains("memories")).toBe(true);
    expect(db.objectStoreNames.contains("albums")).toBe(true);
    expect(db.objectStoreNames.contains("drafts")).toBe(true);
    db.close();
  });

  it("falls back safely to in-memory storage when indexedDB is unavailable", async () => {
    const originalIndexedDB = window.indexedDB;
    vi.stubGlobal("indexedDB", undefined);

    const runtime = await initializeStorage();
    expect(runtime.status.mode).toBe("memory-fallback");
    expect(runtime.status.available).toBe(false);

    await runtime.repository.putAlbum({
      id: "alb-1",
      name: "Christmas Eve",
      themeTag: "classic",
      createdAt: Date.now(),
    });
    const albums = await runtime.repository.listAlbums();
    expect(albums).toHaveLength(1);

    vi.stubGlobal("indexedDB", originalIndexedDB);
  });
});
