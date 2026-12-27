import type { PhotoAssetRecord, ScrapbookRecord } from "@/domain/models/creative";
import { normalizeAlbum, normalizeMemory } from "@/domain/models/normalize";
import type { ListPhotosOptions, StorageRepository } from "@/domain/repositories/storageRepository";
import { decodeImage, type DecodedImage } from "@/features/shared/canvas/canvasKit";
import { decodeScrapbookImages } from "@/features/scrapbook/services/ScrapbookRenderer";
import { activePhotoIds, loadScrapbook } from "@/features/scrapbook/services/scrapbookService";
import { drawFrame, prepareFrameFonts } from "@/features/frames/render";
import { FRAME_SIZE } from "@/features/frames/frames";
import { drawPostcard, preparePostcardFonts } from "@/features/postcards/render";
import { POSTCARD_SIZE } from "@/features/postcards/templates";
import type { Ctx2D } from "@/features/shared/canvas/canvasKit";
import { ExportError, type ExportItem } from "../domain/export.types";

const LIST_ALL = 100_000;
/** Refuse to decode absurdly large sources instead of exhausting memory. */
const MAX_SOURCE_PIXELS = 120_000_000;

/** A whole album or memory: exporting it exports its photos in their stored order. */
export interface ExportGroup {
  key: string;
  type: "album" | "memory";
  id: string;
  title: string;
  createdAt: number;
  thumbnailBlob?: Blob;
  photoIds: string[];
}

function photoItem(photo: PhotoAssetRecord, title: string): ExportItem {
  return {
    key: `photo:${photo.id}`,
    kind: "photo",
    id: photo.id,
    namePrefix: photo.source === "camera" ? "photobooth" : "photo",
    title,
    createdAt: photo.createdAt,
    thumbnailBlob: photo.thumbnailBlob,
  };
}

/** Library photos, newest first. `titleFor` lets the UI localize the label. */
export async function listExportPhotos(
  repo: StorageRepository,
  titleFor: (photo: PhotoAssetRecord) => string,
  options?: ListPhotosOptions,
): Promise<ExportItem[]> {
  return (await repo.listPhotos(options)).map((photo) => photoItem(photo, titleFor(photo)));
}

/**
 * Finished compositions: Photobooth strips and single-photo frames (and, once Postcard
 * Studio exists, postcards). Memories that only wrap library photos are exported through
 * their photos instead, because their stored preview is a small cover thumbnail.
 */
export async function listExportCompositions(repo: StorageRepository): Promise<ExportItem[]> {
  const memories = (await repo.listMemories(LIST_ALL)).map(normalizeMemory);
  const items: ExportItem[] = [];
  for (const memory of memories) {
    // Only memories whose preview is a composed image are compositions. Memories created
    // from library photos are exported through their photos instead.
    if (memory.previewKind === "cover") continue;
    const kind = memory.projectSnapshot?.kind;
    items.push({
      key: `composition:${memory.id}`,
      kind: "composition",
      id: memory.id,
      namePrefix:
        kind === "postcard"
          ? "postcard"
          : kind === "single"
            ? "photobooth-single"
            : "photobooth-strip",
      nameHint: kind === "postcard" ? memory.projectSnapshot.postcard?.templateId : undefined,
      title: memory.title,
      createdAt: memory.createdAt,
      thumbnailBlob: memory.renderedPreviewBlob,
    });
  }
  return items.sort((a, b) => b.createdAt - a.createdAt);
}

export async function listExportScrapbooks(repo: StorageRepository): Promise<ExportItem[]> {
  return (await repo.listScrapbooks()).map((scrapbook) => ({
    key: `scrapbook:${scrapbook.id}`,
    kind: "scrapbook" as const,
    id: scrapbook.id,
    namePrefix: "scrapbook",
    nameHint: scrapbook.title.trim() || "page",
    title: scrapbook.title,
    createdAt: scrapbook.createdAt,
    thumbnailBlob: scrapbook.renderedPreviewBlob,
  }));
}

export async function listExportPostcards(repo: StorageRepository): Promise<ExportItem[]> {
  return (await repo.listPostcards()).map((card) => ({
    key: `postcard:${card.id}`,
    kind: "postcard" as const,
    id: card.id,
    namePrefix: "postcard",
    nameHint: card.title.trim() || card.templateId,
    title: card.title,
    createdAt: card.createdAt,
    thumbnailBlob: card.renderedPreviewBlob,
  }));
}

export async function listExportFrames(repo: StorageRepository): Promise<ExportItem[]> {
  return (await repo.listFrames()).map((frame) => ({
    key: `frame:${frame.id}`,
    kind: "frame" as const,
    id: frame.id,
    namePrefix: "frame",
    nameHint: frame.title.trim() || frame.frameId,
    title: frame.title,
    createdAt: frame.createdAt,
    thumbnailBlob: frame.renderedPreviewBlob,
  }));
}

export async function listExportGroups(repo: StorageRepository): Promise<ExportGroup[]> {
  const [albums, memories] = await Promise.all([repo.listAlbums(), repo.listMemories(LIST_ALL)]);
  const groups: ExportGroup[] = [];
  for (const raw of albums) {
    const album = normalizeAlbum(raw);
    if (album.photoIds.length === 0) continue;
    groups.push({
      key: `album:${album.id}`,
      type: "album",
      id: album.id,
      title: album.name,
      createdAt: album.createdAt,
      thumbnailBlob: album.coverThumbnailBlob,
      photoIds: album.photoIds,
    });
  }
  for (const raw of memories) {
    const memory = normalizeMemory(raw);
    if (memory.photoIds.length === 0) continue;
    groups.push({
      key: `memory:${memory.id}`,
      type: "memory",
      id: memory.id,
      title: memory.title,
      createdAt: memory.createdAt,
      thumbnailBlob: memory.coverThumbnailBlob ?? memory.renderedPreviewBlob,
      photoIds: memory.photoIds,
    });
  }
  return groups.sort((a, b) => b.createdAt - a.createdAt);
}

/** Photo items of a group, in the group's stored order (this order is the numbering order). */
export function expandGroup(group: ExportGroup, titleFor: (index: number) => string): ExportItem[] {
  const year = String(new Date(group.createdAt).getFullYear());
  return group.photoIds.map((photoId, index) => ({
    key: `${group.key}#${photoId}`,
    kind: "photo" as const,
    id: photoId,
    namePrefix: group.type,
    nameHint: group.title.trim() || year,
    title: titleFor(index),
    createdAt: group.createdAt,
  }));
}

/* ------------------------------------------------------------- preparing */

export type PreparedSource =
  | { type: "raster"; blob: Blob; image: DecodedImage }
  | { type: "scrapbook"; record: ScrapbookRecord; images: Map<string, DecodedImage> }
  /** A postcard or framed photo: a design drawn by its own module's renderer. */
  | {
      type: "artwork";
      image: DecodedImage;
      design: { width: number; height: number };
      hasText: boolean;
      fonts: () => Promise<boolean>;
      draw: (ctx: Ctx2D, width: number, height: number) => void;
    };

export function releaseSource(source: PreparedSource): void {
  if (source.type === "raster" || source.type === "artwork") source.image.close();
  else source.images.forEach((image) => image.close());
}

function assertNotAborted(signal?: AbortSignal): void {
  if (signal?.aborted) throw new ExportError("cancelled");
}

/**
 * Source preparation: loads the stored record and decodes what the renderer needs.
 * Nothing is copied beyond the decoded bitmap, and the caller must `releaseSource` it.
 */
export async function prepareSource(
  item: ExportItem,
  repo: StorageRepository,
  signal?: AbortSignal,
): Promise<PreparedSource> {
  assertNotAborted(signal);

  if (item.kind === "scrapbook") {
    const record = await loadScrapbook(repo, item.id);
    if (!record) throw new ExportError("source_missing");
    assertNotAborted(signal);
    const images = await decodeScrapbookImages(
      async (photoId) => (await repo.getPhoto(photoId))?.originalBlob,
      activePhotoIds(record),
    );
    if (signal?.aborted) {
      images.forEach((image) => image.close());
      throw new ExportError("cancelled");
    }
    return { type: "scrapbook", record, images };
  }

  if (item.kind === "postcard" || item.kind === "frame") return prepareArtwork(item, repo, signal);

  let blob: Blob | undefined;
  if (item.kind === "photo") blob = (await repo.getPhoto(item.id))?.originalBlob;
  else blob = (await repo.getMemory(item.id))?.renderedPreviewBlob;
  if (!blob || blob.size === 0) throw new ExportError("source_missing");
  assertNotAborted(signal);

  let image: DecodedImage;
  try {
    image = await decodeImage(blob);
  } catch (cause) {
    throw new ExportError("source_invalid", { cause });
  }
  if (image.width * image.height > MAX_SOURCE_PIXELS || image.width < 1 || image.height < 1) {
    image.close();
    throw new ExportError("source_invalid");
  }
  return { type: "raster", blob, image };
}

async function prepareArtwork(
  item: ExportItem,
  repo: StorageRepository,
  signal?: AbortSignal,
): Promise<PreparedSource> {
  const postcard = item.kind === "postcard" ? await repo.getPostcard(item.id) : undefined;
  const frame = item.kind === "frame" ? await repo.getFrame(item.id) : undefined;
  const record = postcard ?? frame;
  if (!record) throw new ExportError("source_missing");
  if (!record.photoId) throw new ExportError("photo_required");
  const photo = await repo.getPhoto(record.photoId);
  if (!photo) throw new ExportError("source_missing");
  assertNotAborted(signal);

  let image: DecodedImage;
  try {
    image = await decodeImage(photo.originalBlob);
  } catch (cause) {
    throw new ExportError("source_invalid", { cause });
  }

  if (postcard) {
    return {
      type: "artwork",
      image,
      design: POSTCARD_SIZE[postcard.orientation],
      hasText: [postcard.greeting, postcard.to, postcard.message, postcard.from].some((v) =>
        v?.trim(),
      ),
      fonts: () => preparePostcardFonts(postcard),
      draw: (ctx, width, height) => void drawPostcard(ctx, postcard, image, width, height),
    };
  }
  const framed = frame!;
  return {
    type: "artwork",
    image,
    design: FRAME_SIZE[framed.orientation],
    hasText: framed.caption.trim().length > 0,
    fonts: () => prepareFrameFonts(framed),
    draw: (ctx, width, height) => void drawFrame(ctx, framed, image, width, height),
  };
}
