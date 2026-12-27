import type {
  AlbumRecord,
  DraftRecord,
  FrameRecord,
  MemoryItemRecord,
  PhotoAssetRecord,
  PostcardRecord,
  ScrapbookRecord,
} from "@/domain/models/creative";
import type { ListPhotosOptions, StorageRepository } from "@/domain/repositories/storageRepository";
import type { NoelDatabase } from "@/infrastructure/database/noelDb";

export class QuotaExceededStorageError extends Error {
  constructor(message = "Local browser storage quota exceeded") {
    super(message);
    this.name = "QuotaExceededStorageError";
  }
}

function isQuotaError(error: unknown): boolean {
  return (
    error instanceof DOMException &&
    (error.name === "QuotaExceededError" || error.name === "NS_ERROR_DOM_QUOTA_REACHED")
  );
}

async function runWrite<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    if (isQuotaError(error)) {
      throw new QuotaExceededStorageError();
    }
    throw error;
  }
}

export class IndexedDbStorageRepository implements StorageRepository {
  constructor(private readonly db: NoelDatabase) {}

  async getPhoto(id: string): Promise<PhotoAssetRecord | undefined> {
    return this.db.get("photos", id);
  }

  async putPhoto(photo: PhotoAssetRecord): Promise<void> {
    await runWrite(() => this.db.put("photos", photo));
  }

  async deletePhoto(id: string): Promise<void> {
    await this.db.delete("photos", id);
  }

  async listMemories(limit = 50): Promise<MemoryItemRecord[]> {
    const items: MemoryItemRecord[] = [];
    let cursor = await this.db
      .transaction("memories")
      .store.index("by-createdAt")
      .openCursor(null, "prev");
    while (cursor && items.length < limit) {
      items.push(cursor.value);
      cursor = await cursor.continue();
    }
    return items;
  }

  async getMemory(id: string): Promise<MemoryItemRecord | undefined> {
    return this.db.get("memories", id);
  }

  async putMemory(memory: MemoryItemRecord): Promise<void> {
    await runWrite(() => this.db.put("memories", memory));
  }

  async deleteMemory(id: string): Promise<void> {
    await this.db.delete("memories", id);
  }

  async listAlbums(): Promise<AlbumRecord[]> {
    return this.db.getAllFromIndex("albums", "by-createdAt");
  }

  async putAlbum(album: AlbumRecord): Promise<void> {
    await runWrite(() => this.db.put("albums", album));
  }

  async deleteAlbum(id: string): Promise<void> {
    await this.db.delete("albums", id);
  }

  async listPhotos(options: ListPhotosOptions = {}): Promise<PhotoAssetRecord[]> {
    const { limit = 60, offset = 0 } = options;
    const items: PhotoAssetRecord[] = [];
    let cursor = await this.db
      .transaction("photos")
      .store.index("by-createdAt")
      .openCursor(null, "prev");
    if (cursor && offset > 0) {
      cursor = await cursor.advance(offset);
    }
    while (cursor && items.length < limit) {
      items.push(cursor.value);
      cursor = await cursor.continue();
    }
    return items;
  }

  async getAlbum(id: string): Promise<AlbumRecord | undefined> {
    return this.db.get("albums", id);
  }

  async listScrapbooks(): Promise<ScrapbookRecord[]> {
    const items = await this.db.getAllFromIndex("scrapbooks", "by-updatedAt");
    return items.reverse();
  }

  async getScrapbook(id: string): Promise<ScrapbookRecord | undefined> {
    return this.db.get("scrapbooks", id);
  }

  async putScrapbook(scrapbook: ScrapbookRecord): Promise<void> {
    await runWrite(() => this.db.put("scrapbooks", scrapbook));
  }

  async deleteScrapbook(id: string): Promise<void> {
    await this.db.delete("scrapbooks", id);
  }

  async listPostcards(): Promise<PostcardRecord[]> {
    const items = await this.db.getAllFromIndex("postcards", "by-updatedAt");
    return items.reverse();
  }

  async getPostcard(id: string): Promise<PostcardRecord | undefined> {
    return this.db.get("postcards", id);
  }

  async putPostcard(postcard: PostcardRecord): Promise<void> {
    await runWrite(() => this.db.put("postcards", postcard));
  }

  async deletePostcard(id: string): Promise<void> {
    await this.db.delete("postcards", id);
  }

  async listFrames(): Promise<FrameRecord[]> {
    return (await this.db.getAllFromIndex("frames", "by-updatedAt")).reverse();
  }

  async getFrame(id: string): Promise<FrameRecord | undefined> {
    return this.db.get("frames", id);
  }

  async putFrame(frame: FrameRecord): Promise<void> {
    await runWrite(() => this.db.put("frames", frame));
  }

  async deleteFrame(id: string): Promise<void> {
    await this.db.delete("frames", id);
  }

  async getDraft(id: DraftRecord["id"]): Promise<DraftRecord | undefined> {
    return this.db.get("drafts", id);
  }

  async putDraft(draft: DraftRecord): Promise<void> {
    await runWrite(() => this.db.put("drafts", draft));
  }

  async deleteDraft(id: DraftRecord["id"]): Promise<void> {
    await this.db.delete("drafts", id);
  }
}

/**
 * Ephemeral in-memory fallback when IndexedDB is unavailable (e.g., strict Private Mode).
 * Never promises persistence across tab reloads.
 */
export class InMemoryStorageRepository implements StorageRepository {
  private readonly photos = new Map<string, PhotoAssetRecord>();
  private readonly memories = new Map<string, MemoryItemRecord>();
  private readonly albums = new Map<string, AlbumRecord>();
  private readonly scrapbooks = new Map<string, ScrapbookRecord>();
  private readonly frames = new Map<string, FrameRecord>();
  private readonly postcards = new Map<string, PostcardRecord>();
  private readonly drafts = new Map<DraftRecord["id"], DraftRecord>();

  async getPhoto(id: string): Promise<PhotoAssetRecord | undefined> {
    return this.photos.get(id);
  }

  async putPhoto(photo: PhotoAssetRecord): Promise<void> {
    this.photos.set(photo.id, photo);
  }

  async deletePhoto(id: string): Promise<void> {
    this.photos.delete(id);
  }

  async listMemories(limit = 50): Promise<MemoryItemRecord[]> {
    return Array.from(this.memories.values())
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, limit);
  }

  async getMemory(id: string): Promise<MemoryItemRecord | undefined> {
    return this.memories.get(id);
  }

  async putMemory(memory: MemoryItemRecord): Promise<void> {
    this.memories.set(memory.id, memory);
  }

  async deleteMemory(id: string): Promise<void> {
    this.memories.delete(id);
  }

  async listAlbums(): Promise<AlbumRecord[]> {
    return Array.from(this.albums.values()).sort((a, b) => a.createdAt - b.createdAt);
  }

  async putAlbum(album: AlbumRecord): Promise<void> {
    this.albums.set(album.id, album);
  }

  async deleteAlbum(id: string): Promise<void> {
    this.albums.delete(id);
  }

  async listPhotos(options: ListPhotosOptions = {}): Promise<PhotoAssetRecord[]> {
    const { limit = 60, offset = 0 } = options;
    return Array.from(this.photos.values())
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(offset, offset + limit);
  }

  async getAlbum(id: string): Promise<AlbumRecord | undefined> {
    return this.albums.get(id);
  }

  async listScrapbooks(): Promise<ScrapbookRecord[]> {
    return Array.from(this.scrapbooks.values()).sort((a, b) => b.updatedAt - a.updatedAt);
  }

  async getScrapbook(id: string): Promise<ScrapbookRecord | undefined> {
    return this.scrapbooks.get(id);
  }

  async putScrapbook(scrapbook: ScrapbookRecord): Promise<void> {
    this.scrapbooks.set(scrapbook.id, scrapbook);
  }

  async deleteScrapbook(id: string): Promise<void> {
    this.scrapbooks.delete(id);
  }

  async listPostcards(): Promise<PostcardRecord[]> {
    return Array.from(this.postcards.values()).sort((a, b) => b.updatedAt - a.updatedAt);
  }

  async getPostcard(id: string): Promise<PostcardRecord | undefined> {
    return this.postcards.get(id);
  }

  async putPostcard(postcard: PostcardRecord): Promise<void> {
    this.postcards.set(postcard.id, postcard);
  }

  async deletePostcard(id: string): Promise<void> {
    this.postcards.delete(id);
  }

  async listFrames(): Promise<FrameRecord[]> {
    return Array.from(this.frames.values()).sort((a, b) => b.updatedAt - a.updatedAt);
  }

  async getFrame(id: string): Promise<FrameRecord | undefined> {
    return this.frames.get(id);
  }

  async putFrame(frame: FrameRecord): Promise<void> {
    this.frames.set(frame.id, frame);
  }

  async deleteFrame(id: string): Promise<void> {
    this.frames.delete(id);
  }

  async getDraft(id: DraftRecord["id"]): Promise<DraftRecord | undefined> {
    return this.drafts.get(id);
  }

  async putDraft(draft: DraftRecord): Promise<void> {
    this.drafts.set(draft.id, draft);
  }

  async deleteDraft(id: DraftRecord["id"]): Promise<void> {
    this.drafts.delete(id);
  }
}
