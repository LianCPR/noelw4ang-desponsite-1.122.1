import { APP_CONFIG } from "@/app/config/appConfig";
import { PHOTOBOOTH_LAYOUTS } from "../domain/photobooth.layouts";
import { PHOTOBOOTH_QUALITY } from "../domain/photobooth.quality";
import type { CapturedPhoto, PhotoboothLayoutId } from "../domain/photobooth.types";

export type PhotoStripOutputFormat = "png" | "jpeg" | "webp";

function roundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
): void {
  const r = Math.max(0, Math.min(radius, width / 2, height / 2));
  if (typeof ctx.roundRect === "function") {
    ctx.roundRect(x, y, width, height, r);
    return;
  }

  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

async function decodeWithImageElement(blob: Blob): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.src = url;
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("RENDER_FAILED"));
    });
    return img;
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function decodeImageFromBlob(blob: Blob): Promise<ImageBitmap | HTMLImageElement> {
  if (typeof createImageBitmap === "function") {
    try {
      return await createImageBitmap(blob);
    } catch {
      return decodeWithImageElement(blob);
    }
  }
  return decodeWithImageElement(blob);
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  source: ImageBitmap | HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
): void {
  const sw = "naturalWidth" in source ? source.naturalWidth : source.width;
  const sh = "naturalHeight" in source ? source.naturalHeight : source.height;
  if (!sw || !sh) return;

  const targetRatio = dw / dh;
  const sourceRatio = sw / sh;

  let sx = 0;
  let sy = 0;
  let sWidth = sw;
  let sHeight = sh;

  if (sourceRatio > targetRatio) {
    sWidth = sh * targetRatio;
    sx = (sw - sWidth) / 2;
  } else {
    sHeight = sw / targetRatio;
    sy = (sh - sHeight) / 2;
  }

  ctx.drawImage(source, sx, sy, sWidth, sHeight, dx, dy, dw, dh);
}

async function encodeCanvas(
  canvas: HTMLCanvasElement,
  format: PhotoStripOutputFormat,
  quality: number,
): Promise<Blob> {
  if (typeof canvas.toBlob !== "function") {
    throw new Error("RENDER_FAILED");
  }

  const encode = (type: string) =>
    new Promise<Blob | null>((resolve) => {
      canvas.toBlob((blob) => resolve(blob), type, quality);
    });

  const requestedType =
    format === "jpeg" ? "image/jpeg" : format === "webp" ? "image/webp" : "image/png";
  const requested = await encode(requestedType);
  if (requested && requested.size > 0 && (format !== "webp" || requested.type === "image/webp")) {
    return requested;
  }

  if (format === "webp") {
    const jpeg = await encode("image/jpeg");
    if (jpeg && jpeg.size > 0) return jpeg;
  }

  const png = await encode("image/png");
  if (png && png.size > 0) return png;

  throw new Error("RENDER_FAILED");
}

export async function renderPhotoStrip(options: {
  layoutId: PhotoboothLayoutId;
  photos: CapturedPhoto[];
  brandLabel?: string;
  dateLabel?: string;
  locale?: string;
  format?: PhotoStripOutputFormat;
  quality?: number;
  maxLongEdge?: number;
  /** Multiplier on the layout design size. Defaults to the Photobooth quality profile. */
  scale?: number;
}): Promise<Blob> {
  const {
    layoutId,
    photos,
    brandLabel = APP_CONFIG.brandName,
    dateLabel,
    locale = "en-US",
    format = "png",
    quality = 0.95,
    maxLongEdge = PHOTOBOOTH_QUALITY.stripMaxLongEdge,
    scale: requestedScale = PHOTOBOOTH_QUALITY.stripRenderScale,
  } = options;
  const spec = PHOTOBOOTH_LAYOUTS[layoutId];

  if (photos.length < spec.photoCount) {
    throw new Error("RENDER_FAILED");
  }

  if (typeof document !== "undefined" && document.fonts?.ready) {
    await document.fonts.ready;
  }

  // Render above the design size for crisp output, then clamp to the long-edge and
  // pixel-area budgets so large canvases stay safe on mobile browsers.
  const edgeScale = maxLongEdge / Math.max(spec.canvasWidth, spec.canvasHeight);
  const areaScale = Math.sqrt(
    PHOTOBOOTH_QUALITY.stripMaxPixels / (spec.canvasWidth * spec.canvasHeight),
  );
  const scale = Math.max(0.1, Math.min(requestedScale, edgeScale, areaScale));
  const outputWidth = Math.max(1, Math.round(spec.canvasWidth * scale));
  const outputHeight = Math.max(1, Math.round(spec.canvasHeight * scale));

  const canvas = document.createElement("canvas");
  canvas.width = outputWidth;
  canvas.height = outputHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    canvas.width = 0;
    canvas.height = 0;
    throw new Error("RENDER_FAILED");
  }

  const decoded: (ImageBitmap | HTMLImageElement)[] = [];

  try {
    ctx.scale(scale, scale);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    // Paper background
    ctx.fillStyle = spec.backgroundColor;
    ctx.fillRect(0, 0, spec.canvasWidth, spec.canvasHeight);

    // Subtle outer border
    ctx.strokeStyle = spec.borderColor;
    ctx.lineWidth = 4;
    ctx.strokeRect(12, 12, spec.canvasWidth - 24, spec.canvasHeight - 24);

    const innerWidth = spec.canvasWidth - spec.padding * 2 - spec.gap * (spec.columns - 1);
    const slotWidth = innerWidth / spec.columns;
    const innerHeight =
      spec.canvasHeight - spec.padding * 2 - spec.footerHeight - spec.gap * (spec.rows - 1);
    const slotHeight = innerHeight / spec.rows;

    for (let i = 0; i < spec.photoCount; i++) {
      const photo = photos[i];
      if (!photo) continue;

      const col = i % spec.columns;
      const row = Math.floor(i / spec.columns);
      const x = spec.padding + col * (slotWidth + spec.gap);
      const y = spec.padding + row * (slotHeight + spec.gap);

      const bmp = await decodeImageFromBlob(photo.blob);
      decoded.push(bmp);

      ctx.save();
      ctx.beginPath();
      roundedRectPath(ctx, x, y, slotWidth, slotHeight, 8);
      ctx.clip();
      drawCoverImage(ctx, bmp, x, y, slotWidth, slotHeight);
      ctx.restore();

      ctx.strokeStyle = spec.borderColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      roundedRectPath(ctx, x, y, slotWidth, slotHeight, 8);
      ctx.stroke();
    }

    // Footer brand + date stamp
    const footerY = spec.canvasHeight - spec.footerHeight / 2;
    ctx.fillStyle = spec.accentColor;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = '600 28px "Archivo", "Segoe UI", sans-serif';
    ctx.fillText(brandLabel, spec.canvasWidth / 2, footerY - 12);

    const stamp =
      dateLabel ??
      new Date().toLocaleDateString(locale, {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    ctx.fillStyle = spec.textColor;
    ctx.font = '600 18px "Archivo", "Segoe UI", sans-serif';
    ctx.fillText(stamp.toUpperCase(), spec.canvasWidth / 2, footerY + 22);

    return await encodeCanvas(canvas, format, quality);
  } finally {
    for (const item of decoded) {
      if ("close" in item && typeof item.close === "function") {
        item.close();
      }
    }
    canvas.width = 0;
    canvas.height = 0;
  }
}
