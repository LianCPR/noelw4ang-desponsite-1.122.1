import { beforeEach, describe, expect, it } from "vitest";
import {
  usePhotoboothStore,
  usePreferencesStore,
  useSessionDraftStore,
  useUiStore,
} from "@/stores";

describe("Zustand stores foundation", () => {
  beforeEach(() => {
    useSessionDraftStore.getState().clearDraft();
    usePhotoboothStore.getState().resetSession();
  });

  it("supports undo/redo in sessionDraftStore", () => {
    const store = useSessionDraftStore.getState();
    store.createEmptyProject("4", "classic-01");
    expect(useSessionDraftStore.getState().present?.frameId).toBe("classic-01");

    useSessionDraftStore.getState().updateProject((p) => ({ ...p, frameId: "vintage-01" }));
    expect(useSessionDraftStore.getState().present?.frameId).toBe("vintage-01");
    expect(useSessionDraftStore.getState().isDirty).toBe(true);

    useSessionDraftStore.getState().undo();
    expect(useSessionDraftStore.getState().present?.frameId).toBe("classic-01");

    useSessionDraftStore.getState().redo();
    expect(useSessionDraftStore.getState().present?.frameId).toBe("vintage-01");
  });

  it("updates photobooth slot counts when layout changes", () => {
    usePhotoboothStore.getState().setSelectedLayout("6");
    expect(usePhotoboothStore.getState().capturedAssetIds).toHaveLength(6);

    usePhotoboothStore.getState().setSelectedLayout("2");
    expect(usePhotoboothStore.getState().capturedAssetIds).toHaveLength(2);
  });

  it("tracks language preference and toast queue", () => {
    usePreferencesStore.getState().setLanguage("vi", true);
    expect(usePreferencesStore.getState().language).toBe("vi");

    useUiStore.getState().pushToast({ type: "info", message: "Test toast" });
    expect(useUiStore.getState().toasts).toHaveLength(1);
  });
});
