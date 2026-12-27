/** Create / rename / duplicate / delete for saved postcards and framed photos. */
import type {
  FrameOrientation,
  FrameRecord,
  FrameThemeId,
  PostcardOrientation,
  PostcardRecord,
} from "@/domain/models/creative";
import type { StorageRepository } from "@/domain/repositories/storageRepository";
import { DEFAULT_TRANSFORM } from "./draw";

export const WORK_TITLE_MAX = 80;

export interface WorkRecord {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  photoId: string | null;
  renderedPreviewBlob?: Blob;
}

export interface WorkStore<T extends WorkRecord> {
  list: () => Promise<T[]>;
  get: (id: string) => Promise<T | undefined>;
  put: (record: T) => Promise<void>;
  remove: (id: string) => Promise<void>;
}

export const postcardStore = (repo: StorageRepository): WorkStore<PostcardRecord> => ({
  list: () => repo.listPostcards(),
  get: (id) => repo.getPostcard(id),
  put: (record) => repo.putPostcard(record),
  remove: (id) => repo.deletePostcard(id),
});

export const frameStore = (repo: StorageRepository): WorkStore<FrameRecord> => ({
  list: () => repo.listFrames(),
  get: (id) => repo.getFrame(id),
  put: (record) => repo.putFrame(record),
  remove: (id) => repo.deleteFrame(id),
});

export class WorkError extends Error {
  constructor(public readonly code: "missing" | "title_too_long") {
    super(code);
    this.name = "WorkError";
  }
}

export async function createPostcard(
  repo: StorageRepository,
  input: { templateId: FrameThemeId; orientation: PostcardOrientation; photoId?: string | null },
): Promise<PostcardRecord> {
  const now = Date.now();
  const record: PostcardRecord = {
    id: crypto.randomUUID(),
    title: "",
    templateId: input.templateId,
    orientation: input.orientation,
    photoId: input.photoId ?? null,
    photoTransform: { ...DEFAULT_TRANSFORM },
    greeting: "",
    to: "",
    message: "",
    from: "",
    textAlign: "center",
    fontId: "display",
    textColorId: null,
    decorations: [],
    createdAt: now,
    updatedAt: now,
  };
  await repo.putPostcard(record);
  return record;
}

export async function createFrame(
  repo: StorageRepository,
  input: { frameId: FrameThemeId; orientation: FrameOrientation; photoId?: string | null },
): Promise<FrameRecord> {
  const now = Date.now();
  const record: FrameRecord = {
    id: crypto.randomUUID(),
    title: "",
    frameId: input.frameId,
    orientation: input.orientation,
    photoId: input.photoId ?? null,
    photoTransform: { ...DEFAULT_TRANSFORM },
    caption: "",
    createdAt: now,
    updatedAt: now,
  };
  await repo.putFrame(record);
  return record;
}

export async function renameWork<T extends WorkRecord>(
  store: WorkStore<T>,
  id: string,
  title: string,
): Promise<T> {
  const clean = title.trim();
  if (clean.length > WORK_TITLE_MAX) throw new WorkError("title_too_long");
  const record = await store.get(id);
  if (!record) throw new WorkError("missing");
  const next = { ...record, title: clean, updatedAt: Date.now() };
  await store.put(next);
  return next;
}

/** A copy of the editable document. The photo is referenced, never duplicated. */
export async function duplicateWork<T extends WorkRecord>(
  store: WorkStore<T>,
  id: string,
  title: string,
): Promise<T> {
  const record = await store.get(id);
  if (!record) throw new WorkError("missing");
  const now = Date.now();
  const copy = {
    ...record,
    id: crypto.randomUUID(),
    title: title.trim().slice(0, WORK_TITLE_MAX),
    createdAt: now,
    updatedAt: now,
  };
  await store.put(copy);
  return copy;
}
