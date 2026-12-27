import type { PhotoAssetRecord } from "@/domain/models/creative";
import { canvasToBlob, decodeImage, fitLongEdge } from "@/features/shared/canvas/canvasKit";

export const IMPORT_LIMITS = {
  maxFileBytes: 30 * 1024 * 1024,
  maxLongEdge: 2560,
  thumbnailLongEdge: 400,
  acceptedTypes: ["image/jpeg", "image/png", "image/webp"],
} as const;

export type PhotoImportErrorCode =
  "unsupported_type" | "too_large" | "decode_failed" | "encode_failed";

export class PhotoImportError extends Error {
  constructor(public readonly code: PhotoImportErrorCode) {
    super(code);
    this.name = "PhotoImportError";
  }
}

function drawScaled(
  image: Awaited<ReturnType<typeof decodeImage>>,
  size: { width: number; height: number },
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = size.width;
  canvas.height = size.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new PhotoImportError("encode_failed");
  // Transparent PNGs would turn black if the browser has to fall back to JPEG.
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, size.width, size.height);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(image.source, 0, 0, size.width, size.height);
  return canvas;
}

/**
 * Turns a user-selected image file into a local photo record (resized original plus
 * thumbnail). The file never leaves the browser.
 */
export async function importPhotoFile(file: File): Promise<PhotoAssetRecord> {
  if (!(IMPORT_LIMITS.acceptedTypes as readonly string[]).includes(file.type)) {
    throw new PhotoImportError("unsupported_type");
  }
  if (file.size > IMPORT_LIMITS.maxFileBytes) throw new PhotoImportError("too_large");

  let image;
  try {
    image = await decodeImage(file);
  } catch {
    throw new PhotoImportError("decode_failed");
  }

  try {
    const full = fitLongEdge(image.width, image.height, IMPORT_LIMITS.maxLongEdge);
    const thumb = fitLongEdge(image.width, image.height, IMPORT_LIMITS.thumbnailLongEdge);
    let originalBlob: Blob;
    let thumbnailBlob: Blob;
    try {
      originalBlob = await canvasToBlob(drawScaled(image, full), {
        type: "image/webp",
        quality: 0.92,
      });
      thumbnailBlob = await canvasToBlob(drawScaled(image, thumb), {
        type: "image/webp",
        quality: 0.85,
      });
    } catch {
      throw new PhotoImportError("encode_failed");
    }
    return {
      id: crypto.randomUUID(),
      originalBlob,
      thumbnailBlob,
      width: full.width,
      height: full.height,
      source: "upload",
      createdAt: Date.now(),
    };
  } finally {
    image.close();
  }
}
