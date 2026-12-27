import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import { APP_CONFIG } from "@/app/config/appConfig";
import type {
  AlbumRecord,
  DraftRecord,
  FrameRecord,
  MemoryItemRecord,
  PhotoAssetRecord,
  PostcardRecord,
  ScrapbookRecord,
} from "@/domain/models/creative";

export interface NoelDBSchema extends DBSchema {
  photos: {
    key: string;
    value: PhotoAssetRecord;
    indexes: { "by-createdAt": number };
  };
  memories: {
    key: string;
    value: MemoryItemRecord;
    indexes: { "by-createdAt": number; "by-albumId": string };
  };
  albums: {
    key: string;
    value: AlbumRecord;
    indexes: { "by-createdAt": number };
  };
  drafts: {
    key: DraftRecord["id"];
    value: DraftRecord;
    indexes: { "by-updatedAt": number };
  };
  /** Added in schema v3. */
  frames: {
    key: string;
    value: FrameRecord;
    indexes: { "by-updatedAt": number };
  };
  /** Added in schema v2 (Phase 06). */
  scrapbooks: {
    key: string;
    value: ScrapbookRecord;
    indexes: { "by-updatedAt": number };
  };
  /** Added in schema v2 (Phase 06). */
  postcards: {
    key: string;
    value: PostcardRecord;
    indexes: { "by-updatedAt": number };
  };
}

export type NoelDatabase = IDBPDatabase<NoelDBSchema>;

/** How long an upgrade may stay blocked by an older open tab before we give up. */
const BLOCKED_UPGRADE_TIMEOUT_MS = 8000;

export async function openNoelDatabase(
  dbName: string = APP_CONFIG.dbName,
  version: number = APP_CONFIG.dbVersion,
): Promise<NoelDatabase> {
  if (typeof window === "undefined" || !("indexedDB" in window) || !window.indexedDB) {
    throw new Error("INDEXEDDB_UNAVAILABLE");
  }

  let blockedSince: number | null = null;
  const opening = openDB<NoelDBSchema>(dbName, version, {
    upgrade(db, oldVersion, newVersion) {
      if (oldVersion < 1) {
        const photosStore = db.createObjectStore("photos", { keyPath: "id" });
        photosStore.createIndex("by-createdAt", "createdAt");

        const memoriesStore = db.createObjectStore("memories", { keyPath: "id" });
        memoriesStore.createIndex("by-createdAt", "createdAt");
        memoriesStore.createIndex("by-albumId", "albumId");

        const albumsStore = db.createObjectStore("albums", { keyPath: "id" });
        albumsStore.createIndex("by-createdAt", "createdAt");

        const draftsStore = db.createObjectStore("drafts", { keyPath: "id" });
        draftsStore.createIndex("by-updatedAt", "updatedAt");
      }

      // v2 (Phase 06) is purely additive: it creates the two new stores and never
      // touches, rewrites or deletes any v1 record. IndexedDB runs `upgrade` inside one
      // versionchange transaction, so an interrupted upgrade rolls back as a whole; the
      // `contains` guards keep it idempotent if a store already exists.
      if (oldVersion < 2) {
        if (!db.objectStoreNames.contains("scrapbooks")) {
          const scrapbooks = db.createObjectStore("scrapbooks", { keyPath: "id" });
          scrapbooks.createIndex("by-updatedAt", "updatedAt");
        }
        if (!db.objectStoreNames.contains("postcards")) {
          const postcards = db.createObjectStore("postcards", { keyPath: "id" });
          postcards.createIndex("by-updatedAt", "updatedAt");
        }
      }

      // v3 adds saved framed photos. Purely additive, like v2.
      if (
        oldVersion < 3 &&
        (newVersion ?? version) >= 3 &&
        !db.objectStoreNames.contains("frames")
      ) {
        const frames = db.createObjectStore("frames", { keyPath: "id" });
        frames.createIndex("by-updatedAt", "updatedAt");
      }
    },
    blocking(_currentVersion, _blockedVersion, event) {
      // Another tab needs to upgrade the schema: release our connection so it can proceed.
      (event.target as IDBDatabase | null)?.close();
    },
    blocked() {
      // An older tab still holds the previous schema open. Wait a bounded time (below)
      // instead of hanging application start-up forever.
      blockedSince ??= Date.now();
    },
  });

  const watchdog = new Promise<never>((_, reject) => {
    const timer = setInterval(() => {
      if (blockedSince !== null && Date.now() - blockedSince > BLOCKED_UPGRADE_TIMEOUT_MS) {
        clearInterval(timer);
        reject(new Error("INDEXEDDB_UPGRADE_BLOCKED"));
      }
    }, 500);
    void opening.then(
      () => clearInterval(timer),
      () => clearInterval(timer),
    );
  });

  return Promise.race([opening, watchdog]);
}
