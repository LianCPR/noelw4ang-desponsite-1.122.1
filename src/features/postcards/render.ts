import type { PostcardRecord } from "@/domain/models/creative";
import {
  drawDecoration,
  ensureFonts,
  type Ctx2D,
  type DecodedImage,
} from "@/features/shared/canvas/canvasKit";
import { drawOps, drawPhoto, drawRegionText, relRect } from "@/features/shared/artwork/draw";
import {
  STICKER_ANCHORS,
  STICKER_SIZE,
  TEXT_COLORS,
  getTemplate,
  type PostcardRegion,
  type TextColorId,
} from "./templates";

const REGION_STYLE: Record<PostcardRegion, { max: number; min: number; weight: number }> = {
  greeting: { max: 0.085, min: 0.032, weight: 600 },
  to: { max: 0.036, min: 0.022, weight: 600 },
  message: { max: 0.044, min: 0.022, weight: 400 },
  from: { max: 0.036, min: 0.022, weight: 600 },
};

export interface PostcardDrawResult {
  /** Regions whose text is too long to fit even at the smallest size. */
  overflow: PostcardRegion[];
}

/** Draws a postcard onto a canvas of `width` x `height`. Preview, thumbnail and export all use this. */
export function drawPostcard(
  ctx: Ctx2D,
  record: PostcardRecord,
  image: DecodedImage | null,
  width: number,
  height: number,
): PostcardDrawResult {
  const template = getTemplate(record.templateId);
  const background =
    template.backgrounds.find((b) => b.id === record.backgroundId) ?? template.backgrounds[0];
  const layout = template.layout[record.orientation];
  const unit = Math.min(width, height);
  const color = record.textColorId ? TEXT_COLORS[record.textColorId as TextColorId] : undefined;

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  drawOps(ctx, background.ops, width, height);
  drawPhoto(
    ctx,
    image,
    relRect(layout.photo, width, height),
    record.photoTransform,
    template.photo,
    unit,
  );
  drawOps(ctx, template.overlay, width, height);
  if (!record.ornamentsHidden) drawOps(ctx, template.ornaments, width, height);
  for (const sticker of record.decorations) {
    const anchor = STICKER_ANCHORS[record.orientation][sticker.anchor];
    if (!anchor) continue;
    drawDecoration(ctx, sticker.kind, anchor.x * width, anchor.y * height, STICKER_SIZE * unit, {
      primary:
        sticker.kind === "holly" ? "#2F7A4F" : sticker.kind === "snowflake" ? "#7FA9BF" : "#C9A461",
      secondary: "#B3262F",
    });
  }

  const overflow: PostcardRegion[] = [];
  const texts: Record<PostcardRegion, string> = {
    greeting: record.greeting ?? "",
    to: record.to,
    message: record.message,
    from: record.from,
  };
  for (const region of ["greeting", "to", "message", "from"] as const) {
    const fits = drawRegionText(
      ctx,
      texts[region],
      relRect(layout[region], width, height),
      {
        ...REGION_STYLE[region],
        font:
          region === "greeting" && record.fontId === "display"
            ? template.greetingFont
            : record.fontId,
        color: color ?? background.ink,
        align: record.textAlign,
      },
      unit,
    );
    if (!fits) overflow.push(region);
  }
  ctx.restore();
  return { overflow };
}

export function preparePostcardFonts(record: PostcardRecord): Promise<boolean> {
  const sample = [record.greeting, record.to, record.message, record.from].join(" ");
  const families = new Set([record.fontId, getTemplate(record.templateId).greetingFont]);
  return ensureFonts(
    Array.from(families).flatMap((family) => [
      { family, weight: 400 },
      { family, weight: 600 },
    ]),
    sample,
  );
}
