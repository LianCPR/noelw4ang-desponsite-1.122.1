import type { AlbumRecord, FrameThemeId, PhotoAssetRecord } from "@/domain/models/creative";
import { normalizeAlbum, type NormalizedAlbum } from "@/domain/models/normalize";
import type { StorageRepository } from "@/domain/repositories/storageRepository";

export const ALBUM_LIMITS = { nameMax: 60, descriptionMax: 300 } as const;
const LIST_ALL = 100_000;

export type AlbumValidationCode =
  | "name_required"
  | "name_too_long"
  | "description_too_long"
  | "photo_missing"
  | "album_missing"
  | "index_out_of_range";

export class AlbumValidationError extends Error {
  constructor(public readonly code: AlbumValidationCode) {
    super(code);
    this.name = "AlbumValidationError";
  }
}

function cleanFields(name: string, description: string): { name: string; description: string } {
  const cleanName = name.trim();
  const cleanDescription = description.trim();
  if (cleanName.length === 0) throw new AlbumValidationError("name_required");
  if (cleanName.length > ALBUM_LIMITS.nameMax) throw new AlbumValidationError("name_too_long");
  if (cleanDescription.length > ALBUM_LIMITS.descriptionMax) {
    throw new AlbumValidationError("description_too_long");
  }
  return { name: cleanName, description: cleanDescription };
}

async function requireAlbum(repo: StorageRepository, id: string): Promise<NormalizedAlbum> {
  const album = await repo.getAlbum(id);
  if (!album) throw new AlbumValidationError("album_missing");
  return normalizeAlbum(album);
}

async function requirePhoto(repo: StorageRepository, id: string): Promise<PhotoAssetRecord> {
  const photo = await repo.getPhoto(id);
  if (!photo) throw new AlbumValidationError("photo_missing");
  return photo;
}

/** Keeps the stored cover pointer and its small thumbnail copy consistent with `photoIds`. */
async function withCover(
  repo: StorageRepository,
  album: NormalizedAlbum,
  preferredCoverId: string | undefined,
): Promise<AlbumRecord> {
  const coverId =
    preferredCoverId && album.photoIds.includes(preferredCoverId)
      ? preferredCoverId
      : album.photoIds[0];
  const next: AlbumRecord = { ...album, updatedAt: Date.now() };
  if (coverId) {
    const cover = await repo.getPhoto(coverId);
    next.coverPhotoId = coverId;
    if (cover) next.coverThumbnailBlob = cover.thumbnailBlob;
    else delete next.coverThumbnailBlob;
  } else {
    delete next.coverPhotoId;
    delete next.coverThumbnailBlob;
  }
  return next;
}

export async function listNormalizedAlbums(repo: StorageRepository): Promise<NormalizedAlbum[]> {
  const albums = (await repo.listAlbums()).map(normalizeAlbum);
  return albums.sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function createAlbum(
  repo: StorageRepository,
  input: {
    name: string;
    description?: string;
    themeTag?: FrameThemeId;
    photoIds?: readonly string[];
  },
): Promise<AlbumRecord> {
  const { name, description } = cleanFields(input.name, input.description ?? "");
  const now = Date.now();
  const photoIds = Array.from(new Set(input.photoIds ?? []));
  for (const id of photoIds) await requirePhoto(repo, id);

  const base: NormalizedAlbum = {
    id: crypto.randomUUID(),
    name,
    description,
    themeTag: input.themeTag ?? "classic",
    createdAt: now,
    updatedAt: now,
    photoIds,
  };
  const album = await withCover(repo, base, undefined);
  album.updatedAt = now;
  await repo.putAlbum(album);
  return album;
}

export async function updateAlbum(
  repo: StorageRepository,
  id: string,
  patch: { name?: string; description?: string },
): Promise<AlbumRecord> {
  const current = await requireAlbum(repo, id);
  const fields = cleanFields(
    patch.name ?? current.name,
    patch.description ?? current.description ?? "",
  );
  const next: AlbumRecord = { ...current, ...fields, updatedAt: Date.now() };
  await repo.putAlbum(next);
  return next;
}

export async function setAlbumCover(
  repo: StorageRepository,
  id: string,
  photoId: string,
): Promise<AlbumRecord> {
  const current = await requireAlbum(repo, id);
  if (!current.photoIds.includes(photoId)) throw new AlbumValidationError("photo_missing");
  const next = await withCover(repo, current, photoId);
  await repo.putAlbum(next);
  return next;
}

export async function addPhotosToAlbum(
  repo: StorageRepository,
  id: string,
  photoIds: readonly string[],
): Promise<AlbumRecord> {
  const current = await requireAlbum(repo, id);
  const additions = Array.from(new Set(photoIds)).filter(
    (photoId) => !current.photoIds.includes(photoId),
  );
  for (const photoId of additions) await requirePhoto(repo, photoId);
  const merged: NormalizedAlbum = { ...current, photoIds: [...current.photoIds, ...additions] };
  const next = await withCover(repo, merged, current.coverPhotoId);
  await repo.putAlbum(next);
  return next;
}

/** Removes photos from the album only; the photo records themselves are never deleted. */
export async function removePhotosFromAlbum(
  repo: StorageRepository,
  id: string,
  photoIds: readonly string[],
): Promise<AlbumRecord> {
  const current = await requireAlbum(repo, id);
  const drop = new Set(photoIds);
  const merged: NormalizedAlbum = {
    ...current,
    photoIds: current.photoIds.filter((p) => !drop.has(p)),
  };
  const next = await withCover(repo, merged, current.coverPhotoId);
  await repo.putAlbum(next);
  return next;
}

export async function reorderAlbumPhotos(
  repo: StorageRepository,
  id: string,
  fromIndex: number,
  toIndex: number,
): Promise<AlbumRecord> {
  const current = await requireAlbum(repo, id);
  const last = current.photoIds.length - 1;
  if (fromIndex < 0 || fromIndex > last || toIndex < 0 || toIndex > last) {
    throw new AlbumValidationError("index_out_of_range");
  }
  const photoIds = [...current.photoIds];
  const [moved] = photoIds.splice(fromIndex, 1);
  photoIds.splice(toIndex, 0, moved!);
  const next: AlbumRecord = { ...current, photoIds, updatedAt: Date.now() };
  await repo.putAlbum(next);
  return next;
}

/**
 * Deletes the album record. Photos are untouched; memories that were assigned to the
 * album simply become unassigned.
 */
export async function deleteAlbum(repo: StorageRepository, id: string): Promise<void> {
  const memories = await repo.listMemories(LIST_ALL);
  for (const memory of memories) {
    if (memory.albumId === id) {
      const unassigned = { ...memory, updatedAt: Date.now() };
      delete unassigned.albumId;
      await repo.putMemory(unassigned);
    }
  }
  await repo.deleteAlbum(id);
}
