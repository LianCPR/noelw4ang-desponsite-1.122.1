import type { ScrapbookRecord } from "@/domain/models/creative";
import {
  canvasToBlob,
  decodeImage,
  drawDecoration,
  drawImageCover,
  drawTextBlock,
  ensureFonts,
  fitTextBlock,
  fontString,
  mulberry32,
  roundedRectPath,
  type Ctx2D,
  type DecodedImage,
} from "@/features/shared/canvas/canvasKit";
import {
  SCRAPBOOK_BACKGROUNDS,
  SCRAPBOOK_DECORATION_PALETTE,
  SCRAPBOOK_LAYOUTS,
  SCRAPBOOK_PAGE_SIZE,
  type ScrapbookSlotSpec,
} from "../domain/scrapbook.layouts";

/** Photos already decoded by the caller, keyed by photo id. */
export type ScrapbookImages = ReadonlyMap<string, DecodedImage>;

const PAPER = "#FFFDF9";
const PLACEHOLDER = "#EFE5D2";
const PLACEHOLDER_INK = "#B79F86";
const CAPTION_INK = "#4A3426";

function drawBackground(ctx: Ctx2D, backgroundId: ScrapbookRecord["backgroundId"]): void {
  const spec = SCRAPBOOK_BACKGROUNDS[backgroundId];
  const size = SCRAPBOOK_PAGE_SIZE;
  ctx.fillStyle = spec.base;
  ctx.fillRect(0, 0, size, size);

  const random = mulberry32(backgroundId.length * 7919);
  if (spec.texture === "speckle") {
    ctx.fillStyle = "rgb(74 52 38 / 0.07)";
    for (let i = 0; i < 520; i += 1) {
      ctx.fillRect(random() * size, random() * size, 1.5 + random() * 2.5, 1.5 + random() * 2.5);
    }
  } else if (spec.texture === "fibers") {
    ctx.strokeStyle = "rgb(46 31 22 / 0.09)";
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 260; i += 1) {
      const x = random() * size;
      const y = random() * size;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 30 + random() * 90, y + (random() - 0.5) * 6);
      ctx.stroke();
    }
  } else {
    ctx.save();
    ctx.strokeStyle = spec.stitch ?? "#C9A461";
    ctx.globalAlpha = 0.7;
    ctx.lineWidth = 4;
    ctx.setLineDash([22, 16]);
    roundedRectPath(ctx, 28, 28, size - 56, size - 56, 28);
    ctx.stroke();
    ctx.restore();
  }
}

function drawTape(ctx: Ctx2D, centerX: number, topY: number): void {
  ctx.save();
  ctx.translate(centerX, topY);
  ctx.rotate(-0.06);
  ctx.fillStyle = "rgb(201 164 97 / 0.62)";
  ctx.fillRect(-90, -22, 180, 50);
  ctx.fillStyle = "rgb(255 253 249 / 0.25)";
  for (let x = -90; x < 90; x += 18) ctx.fillRect(x, -22, 6, 50);
  ctx.restore();
}

function drawPlaceholder(ctx: Ctx2D, x: number, y: number, w: number, h: number): void {
  ctx.fillStyle = PLACEHOLDER;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = PLACEHOLDER_INK;
  ctx.lineWidth = 3;
  const cx = x + w / 2;
  const cy = y + h / 2;
  const arm = Math.min(w, h) * 0.08;
  ctx.beginPath();
  ctx.moveTo(cx - arm, cy);
  ctx.lineTo(cx + arm, cy);
  ctx.moveTo(cx, cy - arm);
  ctx.lineTo(cx, cy + arm);
  ctx.stroke();
}

function drawSlot(
  ctx: Ctx2D,
  spec: ScrapbookSlotSpec,
  image: DecodedImage | undefined,
  caption: string,
  inkOnPage: string,
): void {
  ctx.save();
  ctx.translate(spec.x + spec.w / 2, spec.y + spec.h / 2);
  ctx.rotate(spec.rotation);
  ctx.translate(-spec.w / 2, -spec.h / 2);

  if (spec.style === "polaroid") {
    ctx.save();
    ctx.shadowColor = "rgb(24 18 14 / 0.28)";
    ctx.shadowBlur = 26;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, spec.w, spec.h);
    ctx.restore();

    const pad = spec.w * 0.054;
    const photoSize = spec.w - pad * 2;
    if (image) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(pad, pad, photoSize, photoSize);
      ctx.clip();
      drawImageCover(ctx, image, { x: pad, y: pad, w: photoSize, h: photoSize });
      ctx.restore();
    } else {
      drawPlaceholder(ctx, pad, pad, photoSize, photoSize);
    }

    const captionBox = {
      x: pad,
      y: pad + photoSize + 8,
      w: photoSize,
      h: spec.h - (pad * 2 + photoSize) - 4,
    };
    if (caption.trim().length > 0 && captionBox.h > 20) {
      const fitted = fitTextBlock(
        ctx,
        caption,
        { width: captionBox.w, height: captionBox.h },
        (px) => fontString("script", px, 600),
        Math.min(64, captionBox.h * 0.62),
        18,
        1.15,
      );
      ctx.fillStyle = CAPTION_INK;
      ctx.font = fontString("script", fitted.px, 600);
      drawTextBlock(ctx, fitted, captionBox, "center", "middle");
    }
  } else {
    // film frame: a dark band with sprocket holes is drawn by the caller; here only the photo.
    if (image) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, spec.w, spec.h);
      ctx.clip();
      drawImageCover(ctx, image, { x: 0, y: 0, w: spec.w, h: spec.h });
      ctx.restore();
    } else {
      drawPlaceholder(ctx, 0, 0, spec.w, spec.h);
    }
    if (caption.trim().length > 0) {
      const box = { x: 0, y: spec.h + 74, w: spec.w, h: 90 };
      const fitted = fitTextBlock(
        ctx,
        caption,
        { width: box.w, height: box.h },
        (px) => fontString("script", px, 600),
        56,
        20,
        1.15,
      );
      ctx.fillStyle = inkOnPage;
      ctx.font = fontString("script", fitted.px, 600);
      drawTextBlock(ctx, fitted, box, "center", "top");
    }
  }

  if (spec.tape) drawTape(ctx, spec.w / 2, 4);
  ctx.restore();
}

function drawFilmBand(ctx: Ctx2D): void {
  const top = 450;
  const height = 540;
  ctx.fillStyle = "#18120E";
  ctx.fillRect(0, top, SCRAPBOOK_PAGE_SIZE, height);
  ctx.fillStyle = "#F8F1E4";
  for (let x = 30; x < SCRAPBOOK_PAGE_SIZE; x += 64) {
    roundedRectPath(ctx, x, top + 14, 30, 24, 5);
    ctx.fill();
    roundedRectPath(ctx, x, top + height - 38, 30, 24, 5);
    ctx.fill();
  }
}

/**
 * Pure drawing of one scrapbook page onto a context already sized to
 * `SCRAPBOOK_PAGE_SIZE * scale`. Used for both the live preview and stored thumbnails, so
 * what the editor shows is what is saved.
 */
export function drawScrapbook(
  ctx: Ctx2D,
  record: ScrapbookRecord,
  images: ScrapbookImages,
  scale: number,
): void {
  const layout = SCRAPBOOK_LAYOUTS[record.layoutId];
  const background = SCRAPBOOK_BACKGROUNDS[record.backgroundId];

  ctx.save();
  ctx.scale(scale, scale);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  drawBackground(ctx, record.backgroundId);
  if (record.layoutId === "film-row") drawFilmBand(ctx);

  layout.slots.slice(0, layout.slotCount).forEach((spec, index) => {
    const slot = record.slots[index];
    const image = slot?.photoId ? images.get(slot.photoId) : undefined;
    drawSlot(ctx, spec, image, slot?.caption ?? "", background.ink);
  });

  for (const decoration of record.decorations) {
    const anchor = layout.anchors[decoration.anchor];
    if (!anchor) continue;
    drawDecoration(
      ctx,
      decoration.kind,
      anchor.x,
      anchor.y,
      anchor.size,
      SCRAPBOOK_DECORATION_PALETTE[decoration.kind],
      (decoration.anchor % 2 === 0 ? -1 : 1) * 0.18,
    );
  }
  ctx.restore();
}

/** Loads the web fonts the page needs, including any Vietnamese captions. */
export async function prepareScrapbookFonts(record: ScrapbookRecord): Promise<boolean> {
  const sample = record.slots.map((slot) => slot.caption).join(" ");
  return ensureFonts([{ family: "script", weight: 600 }], sample);
}

export async function decodeScrapbookImages(
  loadBlob: (photoId: string) => Promise<Blob | undefined>,
  photoIds: readonly string[],
  existing?: ScrapbookImages,
): Promise<Map<string, DecodedImage>> {
  const images = new Map<string, DecodedImage>(existing);
  for (const id of photoIds) {
    if (images.has(id)) continue;
    const blob = await loadBlob(id);
    if (!blob) continue;
    try {
      images.set(id, await decodeImage(blob));
    } catch {
      // An unreadable photo is drawn as an empty frame instead of failing the whole page.
    }
  }
  return images;
}

/** Renders the page to a Blob at `longEdge` pixels (the page is square). */
export async function renderScrapbookBlob(
  record: ScrapbookRecord,
  images: ScrapbookImages,
  longEdge = 900,
  type: "image/png" | "image/jpeg" | "image/webp" = "image/jpeg",
): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = longEdge;
  canvas.height = longEdge;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("CANVAS_UNAVAILABLE");
  drawScrapbook(ctx, record, images, longEdge / SCRAPBOOK_PAGE_SIZE);
  return canvasToBlob(canvas, { type, quality: 0.9 });
}
