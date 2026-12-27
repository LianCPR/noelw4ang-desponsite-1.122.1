import {
  EXPORT_FORMATS,
  EXPORT_FORMAT_SPECS,
  ExportError,
  type ExportFormat,
} from "../domain/export.types";

export type FormatSupport = Record<ExportFormat, boolean>;

let cached: Promise<FormatSupport> | null = null;

function encodeProbe(canvas: HTMLCanvasElement, mimeType: string): Promise<boolean> {
  return new Promise((resolve) => {
    try {
      canvas.toBlob(
        (blob) => resolve(Boolean(blob && blob.size > 0 && blob.type === mimeType)),
        mimeType,
        0.8,
      );
    } catch {
      resolve(false);
    }
  });
}

/**
 * Asks the browser to really encode each format. A format is only reported as supported
 * when the produced Blob has the requested MIME type, because browsers silently fall back
 * to PNG for formats they cannot encode (WebP on older Safari, for example).
 */
export function detectFormatSupport(force = false): Promise<FormatSupport> {
  if (cached && !force) return cached;
  cached = (async () => {
    const result: FormatSupport = { png: false, jpeg: false, webp: false };
    if (typeof document === "undefined") return result;
    const canvas = document.createElement("canvas");
    canvas.width = 2;
    canvas.height = 2;
    const ctx = canvas.getContext("2d");
    if (!ctx) return result;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, 2, 2);
    for (const format of EXPORT_FORMATS) {
      result[format] = await encodeProbe(canvas, EXPORT_FORMAT_SPECS[format].mimeType);
    }
    return result;
  })();
  return cached;
}

export function resetFormatSupportCache(): void {
  cached = null;
}

/**
 * Encodes a canvas in exactly the requested format. It never converts to another
 * format: when the browser cannot produce the MIME type, the export fails with
 * `unsupported_format` so the UI can tell the user instead of delivering a different file.
 */
export function encodeCanvas(
  canvas: HTMLCanvasElement,
  format: ExportFormat,
  quality: number,
): Promise<Blob> {
  const spec = EXPORT_FORMAT_SPECS[format];
  return new Promise((resolve, reject) => {
    try {
      canvas.toBlob(
        (blob) => {
          if (!blob || blob.size === 0) {
            reject(new ExportError("encode_failed"));
          } else if (blob.type !== spec.mimeType) {
            reject(new ExportError("unsupported_format"));
          } else {
            resolve(blob);
          }
        },
        spec.mimeType,
        spec.lossy ? Math.min(1, Math.max(0.1, quality)) : undefined,
      );
    } catch (cause) {
      reject(new ExportError("encode_failed", { cause }));
    }
  });
}
