/**
 * Small Canvas 2D toolkit shared by the Postcard and Scrapbook renderers.
 * Everything here is deterministic (no randomness without a seed) so previews and
 * final output are drawn by exactly the same code.
 */
import type { DecorationKind } from "@/domain/models/creative";

export type Ctx2D = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface DecodedImage {
  source: CanvasImageSource;
  width: number;
  height: number;
  close: () => void;
}

/* ------------------------------------------------------------------ fonts */

export type FontFamilyId = "display" | "sans" | "script";

/** Families come from the Google Fonts request in index.html and all cover Vietnamese. */
export const FONT_STACKS: Record<FontFamilyId, string> = {
  display: '"Archivo", "Segoe UI", Arial, sans-serif',
  sans: '"Plus Jakarta Sans", "Segoe UI", Arial, sans-serif',
  script: '"Dancing Script", "Brush Script MT", "Segoe Script", cursive',
};

const FONT_FACE_NAMES: Record<FontFamilyId, string> = {
  display: "Archivo",
  sans: "Plus Jakarta Sans",
  script: "Dancing Script",
};

export interface FontRequest {
  family: FontFamilyId;
  weight: number;
  italic?: boolean;
}

/**
 * Loads the web fonts needed for `sample` before drawing text on a canvas. Passing the
 * text matters: browsers download the unicode-range subset that actually contains those
 * characters (for example the Vietnamese subset). Resolves to `false` when the fonts could
 * not be loaded in time; drawing then falls back to the next family in the stack.
 */
export async function ensureFonts(
  requests: readonly FontRequest[],
  sample: string,
  timeoutMs = 4000,
): Promise<boolean> {
  const fonts = typeof document !== "undefined" ? document.fonts : undefined;
  if (!fonts || typeof fonts.load !== "function") return false;

  const text = sample.length > 0 ? sample : "Aa";
  const load = Promise.all(
    requests.map((request) =>
      fonts.load(
        `${request.italic ? "italic " : ""}${request.weight} 32px "${FONT_FACE_NAMES[request.family]}"`,
        text,
      ),
    ),
  ).then((results) => results.every((faces) => faces.length > 0));

  const timeout = new Promise<boolean>((resolve) => setTimeout(() => resolve(false), timeoutMs));
  try {
    return await Promise.race([load, timeout]);
  } catch {
    return false;
  }
}

export function fontString(family: FontFamilyId, px: number, weight = 400, italic = false): string {
  return `${italic ? "italic " : ""}${weight} ${Math.round(px * 100) / 100}px ${FONT_STACKS[family]}`;
}

/* ----------------------------------------------------------------- images */

export async function decodeImage(blob: Blob): Promise<DecodedImage> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(blob);
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        close: () => bitmap.close(),
      };
    } catch {
      // fall through to the <img> path
    }
  }
  const url = URL.createObjectURL(blob);
  try {
    const image = new Image();
    image.decoding = "async";
    image.src = url;
    await image.decode();
    return {
      source: image,
      width: image.naturalWidth,
      height: image.naturalHeight,
      close: () => {},
    };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function fitLongEdge(width: number, height: number, maxLongEdge: number) {
  const scale = Math.min(1, maxLongEdge / Math.max(width, height));
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

/** WebP when the browser really encodes it, otherwise JPEG; PNG on request. */
export function canvasToBlob(
  canvas: HTMLCanvasElement,
  options: { type?: "image/png" | "image/webp" | "image/jpeg"; quality?: number } = {},
): Promise<Blob> {
  const { type = "image/png", quality = 0.92 } = options;
  const attempt = (mime: string, q?: number) =>
    new Promise<Blob | null>((resolve) => canvas.toBlob((blob) => resolve(blob), mime, q));

  return (async () => {
    const first = await attempt(type, quality);
    if (first && first.size > 0 && (first.type === type || type === "image/png")) return first;
    if (type === "image/webp") {
      const jpeg = await attempt("image/jpeg", quality);
      if (jpeg && jpeg.size > 0) return jpeg;
    }
    throw new Error("CANVAS_ENCODE_FAILED");
  })();
}

/** Draws `image` to fill `dest` like CSS object-fit: cover, with optional zoom and pan. */
export function drawImageCover(
  ctx: Ctx2D,
  image: DecodedImage,
  dest: Rect,
  transform: { zoom: number; offsetX: number; offsetY: number } = {
    zoom: 1,
    offsetX: 0,
    offsetY: 0,
  },
): void {
  const zoom = Math.max(1, transform.zoom);
  const baseScale = Math.max(dest.w / image.width, dest.h / image.height);
  const visibleW = dest.w / (baseScale * zoom);
  const visibleH = dest.h / (baseScale * zoom);
  const spareX = image.width - visibleW;
  const spareY = image.height - visibleH;
  const clamp = (value: number) => Math.max(-1, Math.min(1, value));
  const sx = spareX / 2 + (spareX / 2) * clamp(transform.offsetX);
  const sy = spareY / 2 + (spareY / 2) * clamp(transform.offsetY);
  ctx.drawImage(image.source, sx, sy, visibleW, visibleH, dest.x, dest.y, dest.w, dest.h);
}

/* ------------------------------------------------------------------ paths */

/** Rounded-rect path that works where `ctx.roundRect` is missing (older Safari). */
export function roundedRectPath(
  ctx: Ctx2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const radius = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

/* ------------------------------------------------------------------- text */

/** Greedy word wrap that also breaks words longer than the line. */
export function wrapLines(ctx: Ctx2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  for (const paragraph of text.replace(/\r\n/g, "\n").split("\n")) {
    if (paragraph.trim().length === 0) {
      lines.push("");
      continue;
    }
    let line = "";
    for (const word of paragraph.split(/\s+/).filter(Boolean)) {
      const candidate = line ? `${line} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        line = candidate;
        continue;
      }
      if (line) lines.push(line);
      let rest = word;
      while (ctx.measureText(rest).width > maxWidth && rest.length > 1) {
        let cut = rest.length - 1;
        while (cut > 1 && ctx.measureText(rest.slice(0, cut)).width > maxWidth) cut -= 1;
        lines.push(rest.slice(0, cut));
        rest = rest.slice(cut);
      }
      line = rest;
    }
    lines.push(line);
  }
  return lines;
}

export interface FittedText {
  px: number;
  lines: string[];
  lineHeightPx: number;
  /** False when the text still overflowed at the minimum size (it is clipped by the caller). */
  fits: boolean;
}

/** Largest font size in [minPx, maxPx] whose wrapped text fits inside the box. */
export function fitTextBlock(
  ctx: Ctx2D,
  text: string,
  box: { width: number; height: number },
  font: (px: number) => string,
  maxPx: number,
  minPx: number,
  lineHeight = 1.25,
): FittedText {
  let px = maxPx;
  for (;;) {
    ctx.font = font(px);
    const lines = wrapLines(ctx, text, box.width);
    const lineHeightPx = px * lineHeight;
    if (lines.length * lineHeightPx <= box.height || px <= minPx) {
      const fits = lines.length * lineHeightPx <= box.height;
      return { px, lines, lineHeightPx, fits };
    }
    px = Math.max(minPx, px - Math.max(1, Math.round(px * 0.06)));
  }
}

export function drawTextBlock(
  ctx: Ctx2D,
  fitted: FittedText,
  box: Rect,
  align: "left" | "center" | "right",
  verticalAlign: "top" | "middle" = "top",
): void {
  const total = fitted.lines.length * fitted.lineHeightPx;
  const maxLines = Math.max(1, Math.floor(box.h / fitted.lineHeightPx));
  const lines = fitted.lines.slice(0, maxLines);
  const startY =
    verticalAlign === "middle" ? box.y + Math.max(0, (box.h - Math.min(total, box.h)) / 2) : box.y;
  const x = align === "left" ? box.x : align === "right" ? box.x + box.w : box.x + box.w / 2;
  ctx.textAlign = align;
  ctx.textBaseline = "top";
  lines.forEach((line, index) => ctx.fillText(line, x, startY + index * fitted.lineHeightPx));
}

/* ------------------------------------------------------------- randomness */

/** Small seeded PRNG so "random" snow, stars and grain are identical on every render. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ------------------------------------------------------------ decorations */

export interface DecorationPalette {
  primary: string;
  secondary: string;
}

/** Vector Christmas decorations, centred on (cx, cy) and sized by `size` (diameter). */
export function drawDecoration(
  ctx: Ctx2D,
  kind: DecorationKind,
  cx: number,
  cy: number,
  size: number,
  palette: DecorationPalette,
  rotation = 0,
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  const r = size / 2;

  if (kind === "star") {
    ctx.fillStyle = palette.primary;
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const radius = i % 2 === 0 ? r : r * 0.45;
      const angle = (Math.PI / 5) * i - Math.PI / 2;
      const px = Math.cos(angle) * radius;
      const py = Math.sin(angle) * radius;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  } else if (kind === "snowflake") {
    ctx.strokeStyle = palette.primary;
    ctx.lineWidth = Math.max(1.5, size * 0.07);
    ctx.lineCap = "round";
    for (let arm = 0; arm < 6; arm += 1) {
      ctx.save();
      ctx.rotate((Math.PI / 3) * arm);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -r);
      ctx.moveTo(0, -r * 0.55);
      ctx.lineTo(r * 0.22, -r * 0.78);
      ctx.moveTo(0, -r * 0.55);
      ctx.lineTo(-r * 0.22, -r * 0.78);
      ctx.stroke();
      ctx.restore();
    }
  } else if (kind === "holly") {
    ctx.fillStyle = palette.primary;
    for (const dir of [-1, 1]) {
      ctx.save();
      ctx.rotate(dir * 0.55);
      ctx.beginPath();
      ctx.ellipse(dir * r * 0.42, -r * 0.18, r * 0.62, r * 0.27, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = palette.secondary;
    for (const [bx, by] of [
      [-0.16, 0.18],
      [0.18, 0.18],
      [0, 0.42],
    ] as const) {
      ctx.beginPath();
      ctx.arc(bx * size, by * size, size * 0.12, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // ornament
    ctx.strokeStyle = palette.secondary;
    ctx.lineWidth = Math.max(1.5, size * 0.04);
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(0, -r * 0.72);
    ctx.stroke();
    ctx.fillStyle = palette.secondary;
    ctx.fillRect(-r * 0.2, -r * 0.78, r * 0.4, r * 0.12);
    ctx.fillStyle = palette.primary;
    ctx.beginPath();
    ctx.arc(0, r * 0.12, r * 0.66, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgb(255 255 255 / 0.35)";
    ctx.beginPath();
    ctx.ellipse(-r * 0.2, -r * 0.12, r * 0.14, r * 0.26, 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
