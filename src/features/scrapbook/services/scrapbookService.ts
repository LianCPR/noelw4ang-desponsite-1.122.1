import type {
  DecorationKind,
  DecorationPlacement,
  ScrapbookBackgroundId,
  ScrapbookLayoutId,
  ScrapbookRecord,
  ScrapbookSlotRecord,
} from "@/domain/models/creative";
import type { StorageRepository } from "@/domain/repositories/storageRepository";
import {
  MAX_SCRAPBOOK_SLOTS,
  SCRAPBOOK_CAPTION_MAX,
  SCRAPBOOK_LAYOUTS,
} from "../domain/scrapbook.layouts";

export const SCRAPBOOK_TITLE_MAX = 80;

export type ScrapbookValidationCode =
  | "title_too_long"
  | "caption_too_long"
  | "scrapbook_missing"
  | "photo_missing"
  | "index_out_of_range"
  | "no_free_anchor";

export class ScrapbookValidationError extends Error {
  constructor(public readonly code: ScrapbookValidationCode) {
    super(code);
    this.name = "ScrapbookValidationError";
  }
}

export function emptySlots(): ScrapbookSlotRecord[] {
  return Array.from({ length: MAX_SCRAPBOOK_SLOTS }, () => ({ photoId: null, caption: "" }));
}

/** Pads or trims to the fixed slot count so older or damaged records still render. */
export function normalizeScrapbook(record: ScrapbookRecord): ScrapbookRecord {
  const slots = emptySlots().map((blank, index) => {
    const stored = record.slots?.[index];
    return stored
      ? {
          photoId: typeof stored.photoId === "string" ? stored.photoId : null,
          caption: String(stored.caption ?? ""),
        }
      : blank;
  });
  return {
    ...record,
    title: typeof record.title === "string" ? record.title : "",
    layoutId: record.layoutId in SCRAPBOOK_LAYOUTS ? record.layoutId : "polaroid-pile",
    slots,
    decorations: Array.isArray(record.decorations) ? record.decorations : [],
  };
}

export async function createScrapbook(
  repo: StorageRepository,
  input: {
    title?: string;
    layoutId?: ScrapbookLayoutId;
    backgroundId?: ScrapbookBackgroundId;
    photoIds?: readonly string[];
  } = {},
): Promise<ScrapbookRecord> {
  const title = (input.title ?? "").trim();
  if (title.length > SCRAPBOOK_TITLE_MAX) throw new ScrapbookValidationError("title_too_long");
  const slots = emptySlots();
  (input.photoIds ?? []).slice(0, MAX_SCRAPBOOK_SLOTS).forEach((photoId, index) => {
    slots[index] = { photoId, caption: "" };
  });
  const now = Date.now();
  const scrapbook: ScrapbookRecord = {
    id: crypto.randomUUID(),
    title,
    layoutId: input.layoutId ?? "polaroid-pile",
    backgroundId: input.backgroundId ?? "cream",
    slots,
    decorations: [],
    createdAt: now,
    updatedAt: now,
  };
  await repo.putScrapbook(scrapbook);
  return scrapbook;
}

export interface ScrapbookEdit {
  title?: string;
  layoutId?: ScrapbookLayoutId;
  backgroundId?: ScrapbookBackgroundId;
  slots?: ScrapbookSlotRecord[];
  decorations?: DecorationPlacement[];
  renderedPreviewBlob?: Blob;
}

/** Applies an edit to an in-memory record (used by the editor for instant updates). */
export function applyScrapbookEdit(record: ScrapbookRecord, edit: ScrapbookEdit): ScrapbookRecord {
  const title = edit.title ?? record.title;
  if (title.trim().length > SCRAPBOOK_TITLE_MAX)
    throw new ScrapbookValidationError("title_too_long");
  const slots = (edit.slots ?? record.slots).map((slot) => {
    if (slot.caption.length > SCRAPBOOK_CAPTION_MAX)
      throw new ScrapbookValidationError("caption_too_long");
    return slot;
  });
  return { ...record, ...edit, title, slots, updatedAt: Date.now() };
}

export async function saveScrapbook(
  repo: StorageRepository,
  record: ScrapbookRecord,
): Promise<ScrapbookRecord> {
  const next = { ...normalizeScrapbook(record), updatedAt: Date.now() };
  await repo.putScrapbook(next);
  return next;
}

export async function loadScrapbook(
  repo: StorageRepository,
  id: string,
): Promise<ScrapbookRecord | undefined> {
  const record = await repo.getScrapbook(id);
  return record ? normalizeScrapbook(record) : undefined;
}

export async function deleteScrapbook(repo: StorageRepository, id: string): Promise<void> {
  // Photos are shared library records; they are intentionally left in place.
  await repo.deleteScrapbook(id);
}

/** Swaps two slots (photo and caption move together). */
export function swapSlots(
  slots: readonly ScrapbookSlotRecord[],
  from: number,
  to: number,
): ScrapbookSlotRecord[] {
  if (from < 0 || to < 0 || from >= slots.length || to >= slots.length) {
    throw new ScrapbookValidationError("index_out_of_range");
  }
  const next = slots.map((slot) => ({ ...slot }));
  [next[from], next[to]] = [next[to]!, next[from]!];
  return next;
}

export function setSlotPhoto(
  slots: readonly ScrapbookSlotRecord[],
  index: number,
  photoId: string | null,
): ScrapbookSlotRecord[] {
  if (index < 0 || index >= slots.length) throw new ScrapbookValidationError("index_out_of_range");
  return slots.map((slot, i) => (i === index ? { ...slot, photoId } : slot));
}

export function setSlotCaption(
  slots: readonly ScrapbookSlotRecord[],
  index: number,
  caption: string,
): ScrapbookSlotRecord[] {
  if (index < 0 || index >= slots.length) throw new ScrapbookValidationError("index_out_of_range");
  if (caption.length > SCRAPBOOK_CAPTION_MAX)
    throw new ScrapbookValidationError("caption_too_long");
  return slots.map((slot, i) => (i === index ? { ...slot, caption } : slot));
}

/** Adds a decoration on the first free anchor of the layout, or throws when all are used. */
export function addDecoration(
  decorations: readonly DecorationPlacement[],
  layoutId: ScrapbookLayoutId,
  kind: DecorationKind,
): DecorationPlacement[] {
  const total = SCRAPBOOK_LAYOUTS[layoutId].anchors.length;
  const used = new Set(decorations.map((d) => d.anchor));
  const anchor = Array.from({ length: total }, (_, i) => i).find((i) => !used.has(i));
  if (anchor === undefined) throw new ScrapbookValidationError("no_free_anchor");
  return [...decorations, { id: crypto.randomUUID(), kind, anchor }];
}

export function removeDecoration(
  decorations: readonly DecorationPlacement[],
  id: string,
): DecorationPlacement[] {
  return decorations.filter((decoration) => decoration.id !== id);
}

/** Photo ids placed on the page for the active layout (inactive slots are ignored). */
export function activePhotoIds(record: ScrapbookRecord): string[] {
  const count = SCRAPBOOK_LAYOUTS[record.layoutId].slotCount;
  return record.slots
    .slice(0, count)
    .map((slot) => slot.photoId)
    .filter((id): id is string => Boolean(id));
}
