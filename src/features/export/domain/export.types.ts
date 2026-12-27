import { APP_CONFIG } from "@/app/config/appConfig";

export const EXPORT_FORMATS = ["png", "jpeg", "webp"] as const;
export type ExportFormat = (typeof EXPORT_FORMATS)[number];

export interface ExportFormatSpec {
  mimeType: "image/png" | "image/jpeg" | "image/webp";
  extension: "png" | "jpg" | "webp";
  /** Lossy formats expose an encoding-quality setting; PNG does not. */
  lossy: boolean;
}

export const EXPORT_FORMAT_SPECS: Record<ExportFormat, ExportFormatSpec> = {
  png: { mimeType: "image/png", extension: "png", lossy: false },
  jpeg: { mimeType: "image/jpeg", extension: "jpg", lossy: true },
  webp: { mimeType: "image/webp", extension: "webp", lossy: true },
};

/**
 * Output size is chosen as a share of the approved long-edge bound. A preset can never
 * exceed `APP_CONFIG.exportBounds` (decision AUDIT-04 is still pending, so that value is
 * treated as read-only here).
 */
export type ExportSizePreset = "full" | "medium" | "small";
export const EXPORT_SIZE_PRESETS: readonly ExportSizePreset[] = ["full", "medium", "small"];

const PRESET_LONG_EDGE: Record<Exclude<ExportSizePreset, "full">, number> = {
  medium: 1600,
  small: 1080,
};

export const EXPORT_QUALITY_MIN = 0.5;
export const EXPORT_QUALITY_MAX = 1;

export interface ExportSettings {
  format: ExportFormat;
  /** Encoding quality 0..1. Ignored for PNG. */
  quality: number;
  size: ExportSizePreset;
}

export const DEFAULT_EXPORT_SETTINGS: ExportSettings = {
  format: "png",
  quality: APP_CONFIG.exportBounds.defaultJpegQuality,
  size: "full",
};

/** The approved long-edge bound for the current device class. */
export function getExportCap(isMobile: boolean): number {
  return isMobile
    ? APP_CONFIG.exportBounds.mobileMaxLongEdge
    : APP_CONFIG.exportBounds.desktopMaxLongEdge;
}

/** Target long edge for a preset. Always <= the approved cap. */
export function resolveTargetLongEdge(size: ExportSizePreset, cap: number): number {
  return size === "full" ? cap : Math.min(PRESET_LONG_EDGE[size], cap);
}

export function isMobileViewport(): boolean {
  return typeof window !== "undefined" && typeof window.matchMedia === "function"
    ? window.matchMedia("(max-width: 767px)").matches
    : false;
}

/* ---------------------------------------------------------------- items */

export type ExportItemKind = "photo" | "composition" | "scrapbook" | "postcard" | "frame";

/** One exportable thing, independent of the page it came from. */
export interface ExportItem {
  /** Unique within the Export Center, e.g. `photo:<id>`. */
  key: string;
  kind: ExportItemKind;
  /** Id of the photo, memory (composition), scrapbook, postcard or framed-photo record. */
  id: string;
  /** File-name stem group, e.g. "photobooth", "memory", "scrapbook". */
  namePrefix: string;
  /** Optional readable part of the file name (a project title, a year, a template). */
  nameHint?: string;
  title: string;
  createdAt: number;
  thumbnailBlob?: Blob;
}

export type ExportErrorCode =
  | "unsupported_format"
  | "source_missing"
  | "photo_required"
  | "source_invalid"
  | "render_failed"
  | "encode_failed"
  | "cancelled";

export class ExportError extends Error {
  constructor(
    public readonly code: ExportErrorCode,
    options?: { cause?: unknown },
  ) {
    super(code, options);
    this.name = "ExportError";
  }
}

export interface ExportResult {
  blob: Blob;
  mimeType: string;
  width: number;
  height: number;
  bytes: number;
  /** True when the original file was delivered unchanged (lossless, already within bounds). */
  passthrough?: boolean;
  /** True when a web font could not be loaded, so a similar fallback font was drawn. */
  fontsFallback?: boolean;
}
