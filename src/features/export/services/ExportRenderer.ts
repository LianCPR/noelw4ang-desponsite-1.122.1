import {
  drawScrapbook,
  prepareScrapbookFonts,
} from "@/features/scrapbook/services/ScrapbookRenderer";
import { SCRAPBOOK_PAGE_SIZE } from "@/features/scrapbook/domain/scrapbook.layouts";
import { fitLongEdge } from "@/features/shared/canvas/canvasKit";
import { ExportError, type ExportFormat } from "../domain/export.types";
import type { PreparedSource } from "./exportSources";

export interface RenderedImage {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
  fontsFallback: boolean;
}

/** Largest canvas edge we will ever allocate, as a last line of defence for memory. */
const HARD_MAX_EDGE = 4096;

function createCanvas(
  width: number,
  height: number,
): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  if (width > HARD_MAX_EDGE || height > HARD_MAX_EDGE) throw new ExportError("render_failed");
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new ExportError("render_failed");
  return { canvas, ctx };
}

/** Frees the pixel buffer right away instead of waiting for garbage collection. */
export function releaseCanvas(canvas: HTMLCanvasElement): void {
  canvas.width = 0;
  canvas.height = 0;
}

/**
 * Rendering stage. Draws a prepared source into a canvas no larger than `targetLongEdge`.
 * Photos and finished compositions are never enlarged; scrapbook pages are vector drawings
 * and are rendered directly at the target size.
 */
export async function renderSource(
  source: PreparedSource,
  format: ExportFormat,
  targetLongEdge: number,
): Promise<RenderedImage> {
  if (source.type === "raster") {
    const { width, height } = fitLongEdge(source.image.width, source.image.height, targetLongEdge);
    const { canvas, ctx } = createCanvas(width, height);
    try {
      // JPEG has no alpha channel: composite on white instead of letting transparency turn black.
      if (format === "jpeg") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, width, height);
      }
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(source.image.source, 0, 0, width, height);
    } catch (cause) {
      releaseCanvas(canvas);
      throw new ExportError("render_failed", { cause });
    }
    return { canvas, width, height, fontsFallback: false };
  }

  if (source.type === "artwork") {
    // Designs are drawn directly at the target size, keeping their aspect ratio.
    const scale = targetLongEdge / Math.max(source.design.width, source.design.height);
    const width = Math.max(1, Math.round(source.design.width * scale));
    const height = Math.max(1, Math.round(source.design.height * scale));
    const { canvas, ctx } = createCanvas(width, height);
    try {
      const fontsReady = await source.fonts();
      source.draw(ctx, width, height);
      return { canvas, width, height, fontsFallback: source.hasText && !fontsReady };
    } catch (cause) {
      releaseCanvas(canvas);
      throw new ExportError("render_failed", { cause });
    }
  }

  const size = Math.max(1, Math.round(targetLongEdge));
  const { canvas, ctx } = createCanvas(size, size);
  try {
    const fontsReady = await prepareScrapbookFonts(source.record);
    drawScrapbook(ctx, source.record, source.images, size / SCRAPBOOK_PAGE_SIZE);
    const hasText = source.record.slots.some((slot) => slot.caption.trim().length > 0);
    return { canvas, width: size, height: size, fontsFallback: hasText && !fontsReady };
  } catch (cause) {
    releaseCanvas(canvas);
    throw new ExportError("render_failed", { cause });
  }
}
