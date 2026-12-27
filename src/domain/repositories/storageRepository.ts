import type {
  AlbumRecord,
  DraftRecord,
  FrameRecord,
  MemoryItemRecord,
  PhotoAssetRecord,
  PostcardRecord,
  ScrapbookRecord,
} from "@/domain/models/creative";

export interface ListPhotosOptions {
  limit?: number;
  offset?: number;
}

export interface StorageRepository {
  getPhoto(id: string): Promise<PhotoAssetRecord | undefined>;
  putPhoto(photo: PhotoAssetRecord): Promise<void>;
  deletePhoto(id: string): Promise<void>;
  /** Newest first. Records include blobs, so callers should page (default limit 60). */
  listPhotos(options?: ListPhotosOptions): Promise<PhotoAssetRecord[]>;

  listMemories(limit?: number): Promise<MemoryItemRecord[]>;
  getMemory(id: string): Promise<MemoryItemRecord | undefined>;
  putMemory(memory: MemoryItemRecord): Promise<void>;
  deleteMemory(id: string): Promise<void>;

  listAlbums(): Promise<AlbumRecord[]>;
  getAlbum(id: string): Promise<AlbumRecord | undefined>;
  putAlbum(album: AlbumRecord): Promise<void>;
  deleteAlbum(id: string): Promise<void>;

  /** Most recently updated first. */
  listScrapbooks(): Promise<ScrapbookRecord[]>;
  getScrapbook(id: string): Promise<ScrapbookRecord | undefined>;
  putScrapbook(scrapbook: ScrapbookRecord): Promise<void>;
  deleteScrapbook(id: string): Promise<void>;

  /** Most recently updated first. */
  listPostcards(): Promise<PostcardRecord[]>;
  getPostcard(id: string): Promise<PostcardRecord | undefined>;
  putPostcard(postcard: PostcardRecord): Promise<void>;
  deletePostcard(id: string): Promise<void>;

  /** Most recently updated first. */
  listFrames(): Promise<FrameRecord[]>;
  getFrame(id: string): Promise<FrameRecord | undefined>;
  putFrame(frame: FrameRecord): Promise<void>;
  deleteFrame(id: string): Promise<void>;

  getDraft(id: DraftRecord["id"]): Promise<DraftRecord | undefined>;
  putDraft(draft: DraftRecord): Promise<void>;
  deleteDraft(id: DraftRecord["id"]): Promise<void>;
}
