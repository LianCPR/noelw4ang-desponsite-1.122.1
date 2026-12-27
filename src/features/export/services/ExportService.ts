import type { StorageRepository } from "@/domain/repositories/storageRepository";
import {
  EXPORT_FORMAT_SPECS,
  ExportError,
  getExportCap,
  isMobileViewport,
  resolveTargetLongEdge,
  type ExportItem,
  type ExportResult,
  type ExportSettings,
} from "../domain/export.types";
import { assignFilenames } from "./filenames";
import { runQueue, type QueueEntry } from "./ExportQueue";
import { releaseCanvas, renderSource } from "./ExportRenderer";
import { prepareSource, releaseSource } from "./exportSources";
import { detectFormatSupport, encodeCanvas, type FormatSupport } from "./formats";

export type ExportStage = "preparing" | "rendering" | "encoding" | "done";

export interface ExportProgress {
  stage: ExportStage;
  /** 0..1 within this item. */
  fraction: number;
}

export interface ExportOptions {
  repo: StorageRepository;
  signal?: AbortSignal;
  onProgress?: (progress: ExportProgress) => void;
  isMobile?: boolean;
  /** Overrides the target size, e.g. for small previews. Still never above the approved cap. */
  longEdgeOverride?: number;
  /** Injectable for tests; detected from the browser by default. */
  support?: FormatSupport;
}

function assertNotAborted(signal?: AbortSignal): void {
  if (signal?.aborted) throw new ExportError("cancelled");
}

/** Checks the request before any work starts. */
export function validateExport(settings: ExportSettings, support: FormatSupport): void {
  if (!(settings.format in EXPORT_FORMAT_SPECS) || !support[settings.format]) {
    throw new ExportError("unsupported_format");
  }
}

/**
 * Exports one item: validate -> prepare source -> render -> encode -> verify -> clean up.
 * Orchestration only; drawing lives in ExportRenderer and encoding in formats.ts.
 */
export async function exportItem(
  item: ExportItem,
  settings: ExportSettings,
  options: ExportOptions,
): Promise<ExportResult> {
  const { repo, signal, onProgress, isMobile = isMobileViewport() } = options;
  const support = options.support ?? (await detectFormatSupport());
  validateExport(settings, support);

  const cap = getExportCap(isMobile);
  const target = Math.min(
    options.longEdgeOverride ?? resolveTargetLongEdge(settings.size, cap),
    cap,
  );
  const spec = EXPORT_FORMAT_SPECS[settings.format];

  onProgress?.({ stage: "preparing", fraction: 0.1 });
  const source = await prepareSource(item, repo, signal);
  let canvas: HTMLCanvasElement | null = null;
  try {
    // Lossless pass-through: a PNG that already fits is delivered as stored, not re-encoded.
    if (
      source.type === "raster" &&
      settings.format === "png" &&
      options.longEdgeOverride === undefined &&
      source.blob.type === spec.mimeType &&
      Math.max(source.image.width, source.image.height) <= target
    ) {
      onProgress?.({ stage: "done", fraction: 1 });
      return {
        blob: source.blob,
        mimeType: source.blob.type,
        width: source.image.width,
        height: source.image.height,
        bytes: source.blob.size,
        passthrough: true,
      };
    }

    assertNotAborted(signal);
    onProgress?.({ stage: "rendering", fraction: 0.5 });
    const rendered = await renderSource(source, settings.format, target);
    canvas = rendered.canvas;

    assertNotAborted(signal);
    onProgress?.({ stage: "encoding", fraction: 0.85 });
    const blob = await encodeCanvas(canvas, settings.format, settings.quality);
    assertNotAborted(signal);

    onProgress?.({ stage: "done", fraction: 1 });
    return {
      blob,
      mimeType: blob.type,
      width: rendered.width,
      height: rendered.height,
      bytes: blob.size,
      ...(rendered.fontsFallback ? { fontsFallback: true } : {}),
    };
  } finally {
    if (canvas) releaseCanvas(canvas);
    releaseSource(source);
  }
}

/* ----------------------------------------------------------------- batch */

export type BatchStatus = QueueEntry<ExportResult>["status"];

export interface BatchEntry {
  item: ExportItem;
  filename: string;
  status: BatchStatus;
  progress: number;
  result?: ExportResult;
  error?: ExportError;
}

export interface BatchOptions extends Omit<ExportOptions, "onProgress"> {
  /** Defaults to 1 on phones and 2 elsewhere to keep memory use low. */
  concurrency?: number;
  /** Reuse names from an earlier run so a retry keeps the same file names. */
  filenames?: ReadonlyMap<string, string>;
  onChange?: (entry: BatchEntry) => void;
}

function toExportError(error: unknown): ExportError {
  if (error instanceof ExportError) return error;
  if (error instanceof Error && error.name === "AbortError") return new ExportError("cancelled");
  return new ExportError("render_failed", { cause: error });
}

/**
 * Runs several exports with bounded concurrency. Each item succeeds or fails on its own:
 * a failure never discards finished files, and failed items can simply be run again.
 */
export async function runExportBatch(
  items: readonly ExportItem[],
  settings: ExportSettings,
  options: BatchOptions,
): Promise<BatchEntry[]> {
  const isMobile = options.isMobile ?? isMobileViewport();
  const reserved = new Set(options.filenames?.values() ?? []);
  const fresh = items.filter((item) => !options.filenames?.has(item.key));
  const generated = assignFilenames(fresh, settings.format, reserved);
  const generatedByKey = new Map(fresh.map((item, index) => [item.key, generated[index]!]));

  const entries: BatchEntry[] = items.map((item) => ({
    item,
    filename: options.filenames?.get(item.key) ?? generatedByKey.get(item.key)!,
    status: "queued",
    progress: 0,
  }));
  const publish = (index: number, patch: Partial<BatchEntry>) => {
    entries[index] = { ...entries[index]!, ...patch };
    options.onChange?.(entries[index]!);
  };

  entries.forEach((entry) => options.onChange?.(entry)); // report the initial queue

  const support = options.support ?? (await detectFormatSupport());
  const outcome = await runQueue(
    items.map((item, index) => ({
      key: item.key,
      run: (signal: AbortSignal) =>
        exportItem(item, settings, {
          ...options,
          isMobile,
          support,
          signal,
          onProgress: (progress) =>
            publish(index, { status: "running", progress: progress.fraction }),
        }),
    })),
    {
      concurrency: options.concurrency ?? (isMobile ? 1 : 2),
      signal: options.signal,
      onChange: (entry) => {
        const index = items.findIndex((item) => item.key === entry.key);
        if (index < 0) return;
        if (entry.status === "done")
          publish(index, { status: "done", progress: 1, result: entry.result });
        else if (entry.status === "failed")
          publish(index, { status: "failed", error: toExportError(entry.error) });
        else if (entry.status === "cancelled") publish(index, { status: "cancelled" });
        else if (entry.status === "running") publish(index, { status: "running" });
      },
    },
  );
  void outcome;
  return entries;
}
