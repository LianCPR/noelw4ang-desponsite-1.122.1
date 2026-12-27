import { create } from "zustand";
import { persist } from "zustand/middleware";

export type ExportHistoryStatus = "done" | "failed";

/**
 * Lightweight metadata about an export. It deliberately holds no image data: the
 * exported file itself is stored by the browser or device, not by the app, so this list
 * is a log of what was exported and is not a way to get a file back.
 */
export interface ExportHistoryEntry {
  id: string;
  filename: string;
  sourceKind: "photo" | "composition" | "scrapbook" | "postcard" | "frame" | "archive";
  format: "png" | "jpeg" | "webp" | "zip";
  status: ExportHistoryStatus;
  exportedAt: number;
  width?: number;
  height?: number;
  bytes?: number;
}

export const EXPORT_HISTORY_LIMIT = 50;

export interface ExportHistoryState {
  entries: ExportHistoryEntry[];
  addEntries: (entries: readonly Omit<ExportHistoryEntry, "id">[]) => void;
  clear: () => void;
}

export const useExportHistoryStore = create<ExportHistoryState>()(
  persist(
    (set) => ({
      entries: [],
      addEntries: (incoming) =>
        set((state) => ({
          entries: [
            ...incoming.map((entry) => ({ ...entry, id: crypto.randomUUID() })).reverse(),
            ...state.entries,
          ].slice(0, EXPORT_HISTORY_LIMIT),
        })),
      clear: () => set({ entries: [] }),
    }),
    { name: "noelw4ang-export-history", version: 1 },
  ),
);
