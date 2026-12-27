import type { AlbumRecord, MemoryItemRecord } from "@/domain/models/creative";

/**
 * Read-side normalization for records written before Phase 06. Old records are never
 * rewritten just to add fields; they are completed with safe defaults when read.
 * All helpers tolerate partially corrupted records instead of throwing.
 */

export type NormalizedMemory = MemoryItemRecord & { favorite: boolean; photoIds: string[] };
export type NormalizedAlbum = AlbumRecord & { updatedAt: number; photoIds: string[] };

function uniqueStrings(values: unknown): string[] {
  if (!Array.isArray(values)) return [];
  const seen = new Set<string>();
  for (const value of values) {
    if (typeof value === "string" && value.length > 0) seen.add(value);
  }
  return Array.from(seen);
}

/** Photo ids of a Phase 05 memory live in its project snapshot slots. */
export function derivePhotoIdsFromSnapshot(memory: MemoryItemRecord): string[] {
  const slots = memory.projectSnapshot?.slots;
  if (!Array.isArray(slots)) return [];
  return uniqueStrings(slots.map((slot) => slot?.photoAssetId));
}

export function normalizeMemory(memory: MemoryItemRecord): NormalizedMemory {
  const explicit = Array.isArray(memory.photoIds) ? uniqueStrings(memory.photoIds) : null;
  return {
    ...memory,
    title: typeof memory.title === "string" ? memory.title : "",
    caption: typeof memory.caption === "string" ? memory.caption : "",
    favorite: memory.favorite === true,
    photoIds: explicit ?? derivePhotoIdsFromSnapshot(memory),
    updatedAt: memory.updatedAt ?? memory.createdAt,
  };
}

export function normalizeAlbum(album: AlbumRecord): NormalizedAlbum {
  const photoIds = uniqueStrings(album.photoIds);
  return {
    ...album,
    name: typeof album.name === "string" ? album.name : "",
    photoIds,
    updatedAt: album.updatedAt ?? album.createdAt,
    coverPhotoId:
      album.coverPhotoId && photoIds.includes(album.coverPhotoId)
        ? album.coverPhotoId
        : photoIds[0],
  };
}

/** True when the stored preview is a composed image (photo strip, framed photo, postcard). */
export function hasComposedPreview(memory: MemoryItemRecord): boolean {
  return memory.previewKind !== "cover";
}

/** True when a gallery card is showing the composition itself rather than a cover photo. */
export function showsComposition(memory: MemoryItemRecord): boolean {
  return hasComposedPreview(memory) && !memory.coverThumbnailBlob;
}

/** The blob a gallery card should show for a memory. */
export function getMemoryDisplayBlob(memory: MemoryItemRecord): Blob {
  return memory.coverThumbnailBlob ?? memory.renderedPreviewBlob;
}
