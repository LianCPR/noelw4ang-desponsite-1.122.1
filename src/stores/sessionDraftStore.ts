import { create } from "zustand";
import type { CreativeProject, FrameThemeId, StripLayout } from "@/domain/models/creative";

const MAX_HISTORY_STEPS = 25;

export interface SessionDraftState {
  present: CreativeProject | null;
  past: CreativeProject[];
  future: CreativeProject[];
  selectedFrameTheme: FrameThemeId | null;
  isDirty: boolean;

  setProject: (project: CreativeProject) => void;
  updateProject: (updater: (prev: CreativeProject) => CreativeProject) => void;
  setSelectedFrameTheme: (theme: FrameThemeId | null) => void;
  createEmptyProject: (layout?: StripLayout, frameId?: string) => void;
  undo: () => void;
  redo: () => void;
  markClean: () => void;
  clearDraft: () => void;
}

export const useSessionDraftStore = create<SessionDraftState>((set, get) => ({
  present: null,
  past: [],
  future: [],
  selectedFrameTheme: null,
  isDirty: false,

  setProject: (project) =>
    set({
      present: project,
      past: [],
      future: [],
      isDirty: false,
    }),

  updateProject: (updater) => {
    const { present, past } = get();
    if (!present) return;
    const next = updater(present);
    const nextPast = [...past, present].slice(-MAX_HISTORY_STEPS);
    set({
      present: next,
      past: nextPast,
      future: [],
      isDirty: true,
    });
  },

  setSelectedFrameTheme: (theme) => set({ selectedFrameTheme: theme }),

  createEmptyProject: (layout = "4", frameId = "classic-01") =>
    set({
      present: {
        id: crypto.randomUUID(),
        kind: layout === "1" ? "single" : "strip",
        layout,
        frameId,
        filterId: "original",
        backgroundId: "cream",
        slots: [],
        stickers: [],
        texts: [],
        updatedAt: Date.now(),
      },
      past: [],
      future: [],
      isDirty: false,
    }),

  undo: () => {
    const { past, present, future } = get();
    if (past.length === 0 || !present) return;
    const previous = past[past.length - 1];
    if (!previous) return;
    set({
      present: previous,
      past: past.slice(0, -1),
      future: [present, ...future].slice(0, MAX_HISTORY_STEPS),
      isDirty: true,
    });
  },

  redo: () => {
    const { past, present, future } = get();
    if (future.length === 0 || !present) return;
    const next = future[0];
    if (!next) return;
    set({
      present: next,
      past: [...past, present].slice(-MAX_HISTORY_STEPS),
      future: future.slice(1),
      isDirty: true,
    });
  },

  markClean: () => set({ isDirty: false }),

  clearDraft: () =>
    set({
      present: null,
      past: [],
      future: [],
      isDirty: false,
    }),
}));
