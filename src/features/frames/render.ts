import type { FrameRecord } from "@/domain/models/creative";
import {
  ensureFonts,
  type Ctx2D,
  type DecodedImage,
  type Rect,
} from "@/features/shared/canvas/canvasKit";
import { drawOps, drawPhoto, drawRegionText } from "@/features/shared/artwork/draw";
import { getFrameDesign, type FrameDesign } from "./frames";

export function photoArea(design: FrameDesign, width: number, height: number): Rect {
  const unit = Math.min(width, height);
  const side = design.margin.side * unit;
  const top = design.margin.top * unit;
  return { x: side, y: top, w: width - side * 2, h: height - top - design.margin.bottom * unit };
}

/** Draws a framed photo. Returns false when the caption is too long to fit. */
export function drawFrame(
  ctx: Ctx2D,
  record: FrameRecord,
  image: DecodedImage | null,
  width: number,
  height: number,
): boolean {
  const design = getFrameDesign(record.frameId);
  const unit = Math.min(width, height);
  const area = photoArea(design, width, height);

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  drawOps(ctx, design.background, width, height);
  drawPhoto(ctx, image, area, record.photoTransform, design.photo, unit);
  drawOps(ctx, design.overlay, width, height);
  const top = area.y + area.h + unit * 0.02;
  const fits = drawRegionText(
    ctx,
    record.caption,
    { x: area.x, y: top, w: area.w, h: Math.max(unit * 0.05, height - top - unit * 0.055) },
    {
      font: design.captionFont,
      weight: 600,
      color: design.captionColor,
      align: "center",
      max: 0.06,
      min: 0.028,
    },
    unit,
  );
  ctx.restore();
  return fits;
}

export function prepareFrameFonts(record: FrameRecord): Promise<boolean> {
  return ensureFonts(
    [{ family: getFrameDesign(record.frameId).captionFont, weight: 600 }],
    record.caption,
  );
}
