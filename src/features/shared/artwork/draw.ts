/**
 * Data-driven artwork drawing shared by Postcards and Frames. Designs are lists of
 * operations in relative units, so one definition works at every size and orientation.
 * Positions are fractions of the canvas; thicknesses and sizes are fractions of its short side.
 */
import type { DecorationKind, PostcardPhotoTransform } from "@/domain/models/creative";
import {
  drawDecoration,
  drawImageCover,
  drawTextBlock,
  fitTextBlock,
  fontString,
  mulberry32,
  roundedRectPath,
  type Ctx2D,
  type DecodedImage,
  type FontFamilyId,
  type Rect,
} from "@/features/shared/canvas/canvasKit";

export type ArtOp =
  | { type: "fill"; color: string }
  | { type: "gradient"; from: string; to: string }
  | { type: "border"; inset: number; width: number; color: string; dash?: number; radius?: number }
  | { type: "dots"; count: number; color: string; min: number; max: number; seed: number }
  | { type: "stars"; count: number; color: string; size: number; seed: number }
  | { type: "candy"; width: number; colors: readonly [string, string] }
  | { type: "film"; band: number; color: string; hole: string }
  | { type: "plaid"; color: string; step: number }
  | { type: "moon"; x: number; y: number; r: number; color: string }
  | { type: "corners"; inset: number; length: number; width: number; color: string }
  | {
      type: "decor";
      kind: DecorationKind;
      x: number;
      y: number;
      size: number;
      primary: string;
      secondary: string;
    };

export interface PhotoStyle {
  /** Border around the photo, fraction of the short side. */
  mat?: number;
  matColor?: string;
  /** Extra mat below the photo (polaroid). */
  matBottom?: number;
  radius?: number;
  /** Radians. */
  rotation?: number;
  shadow?: boolean;
  /** Translucent wash drawn over the photo (e.g. a warm film tint). */
  tint?: string;
}

export function relRect(rect: Rect, width: number, height: number): Rect {
  return { x: rect.x * width, y: rect.y * height, w: rect.w * width, h: rect.h * height };
}

/** Which "random" snow or stars appear depends only on the seed, so every render is identical. */
function scatter(
  seed: number,
  count: number,
  each: (a: number, b: number, c: number) => void,
): void {
  const random = mulberry32(seed);
  for (let i = 0; i < count; i += 1) each(random(), random(), random());
}

export function drawOps(ctx: Ctx2D, ops: readonly ArtOp[], width: number, height: number): void {
  const unit = Math.min(width, height);
  for (const op of ops) {
    ctx.save();
    switch (op.type) {
      case "fill":
        ctx.fillStyle = op.color;
        ctx.fillRect(0, 0, width, height);
        break;
      case "gradient": {
        const gradient = ctx.createLinearGradient(0, 0, 0, height);
        gradient.addColorStop(0, op.from);
        gradient.addColorStop(1, op.to);
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);
        break;
      }
      case "border": {
        const inset = op.inset * unit;
        ctx.strokeStyle = op.color;
        ctx.lineWidth = op.width * unit;
        if (op.dash) ctx.setLineDash([op.dash * unit, op.dash * unit * 0.8]);
        roundedRectPath(
          ctx,
          inset,
          inset,
          width - inset * 2,
          height - inset * 2,
          (op.radius ?? 0) * unit,
        );
        ctx.stroke();
        break;
      }
      case "dots":
        ctx.fillStyle = op.color;
        scatter(op.seed, op.count, (a, b, c) => {
          ctx.beginPath();
          ctx.arc(a * width, b * height, (op.min + c * (op.max - op.min)) * unit, 0, Math.PI * 2);
          ctx.fill();
        });
        break;
      case "stars":
        scatter(op.seed, op.count, (a, b, c) =>
          drawDecoration(ctx, "star", a * width, b * height, op.size * unit * (0.5 + c), {
            primary: op.color,
            secondary: op.color,
          }),
        );
        break;
      case "candy": {
        const w = op.width * unit;
        ctx.beginPath();
        ctx.rect(0, 0, width, height);
        ctx.rect(w, w, width - w * 2, height - w * 2);
        ctx.clip("evenodd");
        ctx.fillStyle = op.colors[0];
        ctx.fillRect(0, 0, width, height);
        ctx.strokeStyle = op.colors[1];
        ctx.lineWidth = w * 0.7;
        for (let x = -height; x < width + height; x += w * 1.6) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x + height, height);
          ctx.stroke();
        }
        break;
      }
      case "film": {
        const band = op.band * unit;
        const hole = band * 0.42;
        ctx.fillStyle = op.color;
        ctx.fillRect(0, 0, width, band);
        ctx.fillRect(0, height - band, width, band);
        ctx.fillStyle = op.hole;
        for (let x = hole * 0.6; x < width; x += hole * 2) {
          roundedRectPath(ctx, x, (band - hole) / 2, hole, hole, hole * 0.2);
          ctx.fill();
          roundedRectPath(ctx, x, height - (band + hole) / 2, hole, hole, hole * 0.2);
          ctx.fill();
        }
        break;
      }
      case "plaid": {
        const step = op.step * unit;
        ctx.fillStyle = op.color;
        for (let x = 0; x < width; x += step) ctx.fillRect(x, 0, step * 0.4, height);
        for (let y = 0; y < height; y += step) ctx.fillRect(0, y, width, step * 0.4);
        break;
      }
      case "moon":
        ctx.fillStyle = op.color;
        ctx.beginPath();
        ctx.arc(op.x * width, op.y * height, op.r * unit, 0, Math.PI * 2);
        ctx.fill();
        break;
      case "corners": {
        const i = op.inset * unit;
        const l = op.length * unit;
        ctx.strokeStyle = op.color;
        ctx.lineWidth = op.width * unit;
        for (const [x, y, dx, dy] of [
          [i, i, 1, 1],
          [width - i, i, -1, 1],
          [i, height - i, 1, -1],
          [width - i, height - i, -1, -1],
        ] as const) {
          ctx.beginPath();
          ctx.moveTo(x + l * dx, y);
          ctx.lineTo(x, y);
          ctx.lineTo(x, y + l * dy);
          ctx.stroke();
        }
        break;
      }
      case "decor":
        drawDecoration(ctx, op.kind, op.x * width, op.y * height, op.size * unit, {
          primary: op.primary,
          secondary: op.secondary,
        });
        break;
    }
    ctx.restore();
  }
}

/** Draws the photo (cover fit with the user's zoom and pan) or an empty frame when there is none. */
export function drawPhoto(
  ctx: Ctx2D,
  image: DecodedImage | null,
  rect: Rect,
  transform: PostcardPhotoTransform,
  style: PhotoStyle,
  unit: number,
): void {
  const mat = (style.mat ?? 0) * unit;
  const bottom = (style.matBottom ?? 0) * unit;
  const radius = (style.radius ?? 0) * unit;
  ctx.save();
  ctx.translate(rect.x + rect.w / 2, rect.y + rect.h / 2);
  ctx.rotate(style.rotation ?? 0);
  ctx.translate(-rect.w / 2, -rect.h / 2);

  if (mat > 0 || style.shadow) {
    ctx.save();
    if (style.shadow) {
      ctx.shadowColor = "rgb(24 18 14 / 0.3)";
      ctx.shadowBlur = unit * 0.02;
      ctx.shadowOffsetY = unit * 0.008;
    }
    ctx.fillStyle = style.matColor ?? "#FFFDF9";
    roundedRectPath(
      ctx,
      -mat,
      -mat,
      rect.w + mat * 2,
      rect.h + mat * 2 + bottom,
      radius ? radius + mat : 0,
    );
    ctx.fill();
    ctx.restore();
  }

  roundedRectPath(ctx, 0, 0, rect.w, rect.h, radius);
  ctx.clip();
  if (image) {
    drawImageCover(ctx, image, { x: 0, y: 0, w: rect.w, h: rect.h }, transform);
  } else {
    ctx.fillStyle = "#EFE5D2";
    ctx.fillRect(0, 0, rect.w, rect.h);
    const arm = Math.min(rect.w, rect.h) * 0.08;
    ctx.strokeStyle = "#B79F86";
    ctx.lineWidth = unit * 0.004;
    ctx.beginPath();
    ctx.moveTo(rect.w / 2 - arm, rect.h / 2);
    ctx.lineTo(rect.w / 2 + arm, rect.h / 2);
    ctx.moveTo(rect.w / 2, rect.h / 2 - arm);
    ctx.lineTo(rect.w / 2, rect.h / 2 + arm);
    ctx.stroke();
  }
  if (style.tint && image) {
    ctx.fillStyle = style.tint;
    ctx.fillRect(0, 0, rect.w, rect.h);
  }
  ctx.restore();
}

export interface TextRegionStyle {
  font: FontFamilyId;
  weight: number;
  color: string;
  align: "left" | "center" | "right";
  /** Largest and smallest font size, as fractions of the short side. */
  max: number;
  min: number;
}

/**
 * Draws user text inside a region, shrinking it to fit. Returns false when it still does not
 * fit at the minimum size, so the editor can tell the user instead of clipping silently.
 */
export function drawRegionText(
  ctx: Ctx2D,
  text: string,
  box: Rect,
  style: TextRegionStyle,
  unit: number,
): boolean {
  if (text.trim().length === 0) return true;
  const font = (px: number) => fontString(style.font, px, style.weight);
  const fitted = fitTextBlock(
    ctx,
    text,
    { width: box.w, height: box.h },
    font,
    Math.min(style.max * unit, box.h / 1.25),
    Math.min(style.min * unit, box.h / 1.25),
    1.25,
  );
  ctx.save();
  ctx.fillStyle = style.color;
  ctx.font = font(fitted.px);
  drawTextBlock(ctx, fitted, box, style.align, "middle");
  ctx.restore();
  return fitted.fits;
}

export const DEFAULT_TRANSFORM: PostcardPhotoTransform = { zoom: 1, offsetX: 0, offsetY: 0 };
