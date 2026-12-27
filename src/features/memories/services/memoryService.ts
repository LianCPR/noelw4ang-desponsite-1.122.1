import type { CreativeProject, MemoryItemRecord, PhotoAssetRecord } from "@/domain/models/creative";
import { normalizeMemory, type NormalizedMemory } from "@/domain/models/normalize";
import type { StorageRepository } from "@/domain/repositories/storageRepository";
import { releaseUnreferencedPhotos } from "./photoReferences";

export const MEMORY_LIMITS = { titleMax: 80, captionMax: 500 } as const;
const LIST_ALL = 100_000;

export type MemoryValidationCode =
  | "title_required"
  | "title_too_long"
  | "caption_too_long"
  | "no_photos"
  | "photo_missing"
  | "memory_missing";

export class MemoryValidationError extends Error {
  constructor(public readonly code: MemoryValidationCode) {
    super(code);
    this.name = "MemoryValidationError";
  }
}

export interface CreateMemoryInput {
  title: string;
  caption?: string;
  photoIds: readonly string[];
  coverPhotoId?: string;
  albumId?: string;
  favorite?: boolean;
}

export interface UpdateMemoryPatch {
  title?: string;
  caption?: string;
  /** `null` removes the memory from its album. */
  albumId?: string | null;
  photoIds?: readonly string[];
  /** `null` resets the cover (single memories fall back to their first photo). */
  coverPhotoId?: string | null;
  favorite?: boolean;
}

function validateText(title: string, caption: string): { title: string; caption: string } {
  const cleanTitle = title.trim();
  const cleanCaption = caption.trim();
  if (cleanTitle.length === 0) throw new MemoryValidationError("title_required");
  if (cleanTitle.length > MEMORY_LIMITS.titleMax) throw new MemoryValidationError("title_too_long");
  if (cleanCaption.length > MEMORY_LIMITS.captionMax) {
    throw new MemoryValidationError("caption_too_long");
  }
  return { title: cleanTitle, caption: cleanCaption };
}

function unique(ids: readonly string[]): string[] {
  return Array.from(new Set(ids.filter((id) => id.length > 0)));
}

async function requirePhotos(
  repo: StorageRepository,
  ids: readonly string[],
): Promise<Map<string, PhotoAssetRecord>> {
  const found = new Map<string, PhotoAssetRecord>();
  for (const id of ids) {
    const photo = await repo.getPhoto(id);
    if (!photo) throw new MemoryValidationError("photo_missing");
    found.set(id, photo);
  }
  return found;
}

function buildSingleProject(photoIds: readonly string[], now: number): CreativeProject {
  return {
    id: crypto.randomUUID(),
    kind: "single",
    layout: "1",
    frameId: "classic",
    filterId: "original",
    backgroundId: "cream",
    slots: photoIds.map((photoAssetId, index) => ({
      slotId: `slot-${index + 1}`,
      photoAssetId,
      cropTransform: { x: 0, y: 0, scale: 1, rotation: 0 },
    })),
    stickers: [],
    texts: [],
    updatedAt: now,
  };
}

function applyCover(memory: MemoryItemRecord, cover: PhotoAssetRecord | undefined): void {
  if (cover) {
    memory.coverPhotoId = cover.id;
    memory.coverThumbnailBlob = cover.thumbnailBlob;
    // Only a memory created from library photos has no composed image; its preview is its cover.
    // A composed preview (for example a Photobooth strip) is never overwritten.
    if (memory.previewKind === "cover") memory.renderedPreviewBlob = cover.thumbnailBlob;
  } else {
    delete memory.coverPhotoId;
    delete memory.coverThumbnailBlob;
  }
}

/** All memories, newest first, completed with Phase 06 defaults. */
export async function listNormalizedMemories(repo: StorageRepository): Promise<NormalizedMemory[]> {
  return (await repo.listMemories(LIST_ALL)).map(normalizeMemory);
}

export async function createMemory(
  repo: StorageRepository,
  input: CreateMemoryInput,
): Promise<MemoryItemRecord> {
  const { title, caption } = validateText(input.title, input.caption ?? "");
  const photoIds = unique(input.photoIds);
  if (photoIds.length === 0) throw new MemoryValidationError("no_photos");
  const photos = await requirePhotos(repo, photoIds);

  const coverId =
    input.coverPhotoId && photoIds.includes(input.coverPhotoId) ? input.coverPhotoId : photoIds[0]!;
  const cover = photos.get(coverId)!;
  const now = Date.now();

  const memory: MemoryItemRecord = {
    id: crypto.randomUUID(),
    title,
    caption,
    projectSnapshot: buildSingleProject(photoIds, now),
    renderedPreviewBlob: cover.thumbnailBlob,
    previewKind: "cover",
    createdAt: now,
    updatedAt: now,
    favorite: input.favorite === true,
    photoIds,
    ...(input.albumId ? { albumId: input.albumId } : {}),
  };
  applyCover(memory, cover);
  await repo.putMemory(memory);
  return memory;
}

export async function updateMemory(
  repo: StorageRepository,
  id: string,
  patch: UpdateMemoryPatch,
): Promise<MemoryItemRecord> {
  const existing = await repo.getMemory(id);
  if (!existing) throw new MemoryValidationError("memory_missing");

  const current = normalizeMemory(existing);
  const next: MemoryItemRecord = { ...existing };
  const text = validateText(patch.title ?? current.title, patch.caption ?? current.caption);
  next.title = text.title;
  next.caption = text.caption;

  if (patch.favorite !== undefined) next.favorite = patch.favorite;
  if (patch.albumId === null) delete next.albumId;
  else if (patch.albumId !== undefined) next.albumId = patch.albumId;

  const coverPreview = existing.previewKind === "cover";
  let photoIds = current.photoIds;
  const photoCache = new Map<string, PhotoAssetRecord>();

  if (patch.photoIds) {
    photoIds = unique(patch.photoIds);
    if (coverPreview && photoIds.length === 0) throw new MemoryValidationError("no_photos");
    const added = photoIds.filter((photoId) => !current.photoIds.includes(photoId));
    for (const [photoId, photo] of await requirePhotos(repo, added)) photoCache.set(photoId, photo);
    next.photoIds = photoIds;
    if (coverPreview) {
      next.projectSnapshot = {
        ...buildSingleProject(photoIds, Date.now()),
        id: existing.projectSnapshot.id,
      };
    }
  }

  // Resolve the cover. An explicit choice must be one of the memory's photos.
  let coverId: string | undefined = current.coverPhotoId;
  if (patch.coverPhotoId === null) coverId = undefined;
  else if (patch.coverPhotoId !== undefined) {
    if (!photoIds.includes(patch.coverPhotoId)) throw new MemoryValidationError("photo_missing");
    coverId = patch.coverPhotoId;
  }
  if (coverId && !photoIds.includes(coverId)) coverId = undefined;
  if (!coverId && coverPreview) coverId = photoIds[0];

  const coverChanged = coverId !== current.coverPhotoId || patch.photoIds !== undefined;
  if (coverChanged) {
    const cover = coverId ? (photoCache.get(coverId) ?? (await repo.getPhoto(coverId))) : undefined;
    applyCover(next, cover);
  }

  next.updatedAt = Date.now();
  await repo.putMemory(next);
  return next;
}

export async function setMemoryFavorite(
  repo: StorageRepository,
  id: string,
  favorite: boolean,
): Promise<MemoryItemRecord> {
  return updateMemory(repo, id, { favorite });
}

/**
 * Deletes the memory and then only those of its photos that nothing else uses.
 * Photos still referenced by an album, scrapbook, postcard, draft or another memory
 * are kept. Returns the removed photo ids.
 */
export async function deleteMemory(repo: StorageRepository, id: string): Promise<string[]> {
  const existing = await repo.getMemory(id);
  if (!existing) return [];
  const normalized = normalizeMemory(existing);
  const candidates = [
    ...normalized.photoIds,
    ...(normalized.coverPhotoId ? [normalized.coverPhotoId] : []),
  ];
  await repo.deleteMemory(id);
  try {
    return await releaseUnreferencedPhotos(repo, candidates);
  } catch {
    // The memory is already gone. A failed cleanup can only leave reusable library photos.
    return [];
  }
}
