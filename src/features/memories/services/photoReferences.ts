import type { StorageRepository } from "@/domain/repositories/storageRepository";
import { normalizeAlbum, normalizeMemory } from "@/domain/models/normalize";

const DRAFT_IDS = ["active-studio", "active-postcard", "active-photobooth"] as const;
const ALL = 100_000;

/**
 * Every photo id that is still used by a memory, album, scrapbook, postcard or draft.
 * Photo blobs are stored once in `photos`; everything else only holds ids, so this is
 * the single place that decides whether a photo record is still needed.
 */
export async function collectReferencedPhotoIds(
  repo: StorageRepository,
  options: { ignoreMemoryId?: string } = {},
): Promise<Set<string>> {
  const referenced = new Set<string>();
  const add = (id: string | null | undefined) => {
    if (id) referenced.add(id);
  };

  const [memories, albums, scrapbooks, postcards, frames] = await Promise.all([
    repo.listMemories(ALL),
    repo.listAlbums(),
    repo.listScrapbooks(),
    repo.listPostcards(),
    repo.listFrames(),
  ]);

  for (const raw of memories) {
    if (raw.id === options.ignoreMemoryId) continue;
    const memory = normalizeMemory(raw);
    memory.photoIds.forEach(add);
    add(memory.coverPhotoId);
  }
  for (const raw of albums) {
    const album = normalizeAlbum(raw);
    album.photoIds.forEach(add);
    add(album.coverPhotoId);
  }
  for (const scrapbook of scrapbooks) scrapbook.slots.forEach((slot) => add(slot.photoId));
  for (const postcard of postcards) add(postcard.photoId);
  for (const frame of frames) add(frame.photoId);

  for (const draftId of DRAFT_IDS) {
    const draft = await repo.getDraft(draftId);
    draft?.project?.slots?.forEach((slot) => add(slot.photoAssetId));
  }
  return referenced;
}

/** Deletes only the candidate photos that nothing references any more. */
export async function releaseUnreferencedPhotos(
  repo: StorageRepository,
  candidateIds: readonly string[],
): Promise<string[]> {
  if (candidateIds.length === 0) return [];
  const referenced = await collectReferencedPhotoIds(repo);
  const removable = Array.from(new Set(candidateIds)).filter((id) => !referenced.has(id));
  for (const id of removable) {
    await repo.deletePhoto(id);
  }
  return removable;
}

/** How many photos would be removed if `memoryId` were deleted now (for the confirm dialog). */
export async function countPhotosOnlyUsedByMemory(
  repo: StorageRepository,
  memoryId: string,
): Promise<number> {
  const memory = await repo.getMemory(memoryId);
  if (!memory) return 0;
  const referenced = await collectReferencedPhotoIds(repo, { ignoreMemoryId: memoryId });
  return normalizeMemory(memory).photoIds.filter((id) => !referenced.has(id)).length;
}
