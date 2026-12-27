import { PHOTOBOOTH_QUALITY } from "../domain/photobooth.quality";
import type { CapturedPhoto } from "../domain/photobooth.types";

async function canvasToBlobWithFallback(
  canvas: HTMLCanvasElement,
  quality: number = PHOTOBOOTH_QUALITY.captureEncoderQuality,
): Promise<{ blob: Blob; mimeType: string }> {
  if (typeof canvas.toBlob !== "function") {
    throw new Error("CAPTURE_FAILED");
  }

  const tryEncode = (type: string) =>
    new Promise<Blob | null>((resolve) => {
      canvas.toBlob((b) => resolve(b), type, quality);
    });

  const webp = await tryEncode("image/webp");
  if (webp && webp.size > 0 && webp.type === "image/webp") {
    return { blob: webp, mimeType: "image/webp" };
  }

  const jpeg = await tryEncode("image/jpeg");
  if (jpeg && jpeg.size > 0) {
    return { blob: jpeg, mimeType: "image/jpeg" };
  }

  throw new Error("CAPTURE_FAILED");
}

function cleanupCanvas(canvas: HTMLCanvasElement): void {
  canvas.width = 0;
  canvas.height = 0;
}

function computeCaptureSize(
  width: number,
  height: number,
  maxLongEdge: number,
): { width: number; height: number } {
  const scale = Math.min(1, maxLongEdge / Math.max(width, height));
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

/**
 * Centered crop of the source frame to the target aspect ratio so the stored
 * photo is exactly what the viewfinder showed (object-fit: cover).
 */
function computeCropRect(
  sourceWidth: number,
  sourceHeight: number,
  targetAspect: number,
): { sx: number; sy: number; sw: number; sh: number } {
  const sourceAspect = sourceWidth / sourceHeight;
  if (
    !Number.isFinite(targetAspect) ||
    targetAspect <= 0 ||
    Math.abs(sourceAspect - targetAspect) < 0.001
  ) {
    return { sx: 0, sy: 0, sw: sourceWidth, sh: sourceHeight };
  }
  if (sourceAspect > targetAspect) {
    const sw = Math.round(sourceHeight * targetAspect);
    return { sx: Math.round((sourceWidth - sw) / 2), sy: 0, sw, sh: sourceHeight };
  }
  const sh = Math.round(sourceWidth / targetAspect);
  return { sx: 0, sy: Math.round((sourceHeight - sh) / 2), sw: sourceWidth, sh };
}

export async function captureVideoFrame(options: {
  video: HTMLVideoElement;
  sessionId: string;
  mirror: boolean;
  maxLongEdge?: number;
  /** Crop target (width / height). Defaults to the Photobooth slot ratio (4:3). */
  aspectRatio?: number;
}): Promise<CapturedPhoto> {
  const { video, sessionId, mirror } = options;
  const maxLongEdge = options.maxLongEdge ?? PHOTOBOOTH_QUALITY.captureMaxLongEdge;
  const aspectRatio = options.aspectRatio ?? PHOTOBOOTH_QUALITY.captureAspectRatio;

  const sourceWidth = video.videoWidth;
  const sourceHeight = video.videoHeight;
  if (
    !Number.isFinite(sourceWidth) ||
    !Number.isFinite(sourceHeight) ||
    sourceWidth <= 0 ||
    sourceHeight <= 0 ||
    video.readyState < 2
  ) {
    throw new Error("CAPTURE_FAILED");
  }

  const crop = computeCropRect(sourceWidth, sourceHeight, aspectRatio);
  const { width, height } = computeCaptureSize(crop.sw, crop.sh, maxLongEdge);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    cleanupCanvas(canvas);
    throw new Error("CAPTURE_FAILED");
  }

  try {
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.save();
    if (mirror) {
      ctx.translate(width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, width, height);
    ctx.restore();

    const { blob, mimeType } = await canvasToBlobWithFallback(canvas);
    if (blob.size <= 0) {
      throw new Error("CAPTURE_FAILED");
    }

    const maxThumbEdge = 400;
    const thumbScale = Math.min(1, maxThumbEdge / Math.max(width, height));
    const thumbWidth = Math.max(1, Math.round(width * thumbScale));
    const thumbHeight = Math.max(1, Math.round(height * thumbScale));

    const thumbCanvas = document.createElement("canvas");
    thumbCanvas.width = thumbWidth;
    thumbCanvas.height = thumbHeight;
    let thumbnail = blob;

    try {
      const thumbCtx = thumbCanvas.getContext("2d");
      if (thumbCtx) {
        thumbCtx.imageSmoothingEnabled = true;
        thumbCtx.imageSmoothingQuality = "high";
        thumbCtx.drawImage(canvas, 0, 0, thumbWidth, thumbHeight);
        const thumbEncoded = await canvasToBlobWithFallback(
          thumbCanvas,
          PHOTOBOOTH_QUALITY.thumbnailEncoderQuality,
        );
        thumbnail = thumbEncoded.blob;
      }
    } catch {
      thumbnail = blob;
    } finally {
      cleanupCanvas(thumbCanvas);
    }

    return {
      id: crypto.randomUUID(),
      blob,
      thumbnail,
      width,
      height,
      mimeType,
      fileSize: blob.size,
      createdAt: Date.now(),
      sessionId,
    };
  } finally {
    cleanupCanvas(canvas);
  }
}
