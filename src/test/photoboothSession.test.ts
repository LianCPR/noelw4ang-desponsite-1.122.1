import { createElement, type ReactNode } from "react";
import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { StorageContext } from "@/app/storageContext";
import type { CapturedPhoto } from "@/features/photobooth/domain/photobooth.types";
import { usePhotoboothSession } from "@/features/photobooth/hooks/usePhotoboothSession";
import type { CameraService } from "@/features/photobooth/services/CameraService";
import { captureVideoFrame } from "@/features/photobooth/services/PhotoCaptureService";
import { renderPhotoStrip } from "@/features/photobooth/services/PhotoStripRenderer";
import {
  InMemoryStorageRepository,
  QuotaExceededStorageError,
} from "@/infrastructure/repositories/indexedDbStorageRepository";
import { usePhotoboothStore } from "@/stores/photoboothStore";
import { useSessionDraftStore } from "@/stores/sessionDraftStore";

vi.mock("@/features/photobooth/services/PhotoCaptureService", () => ({
  captureVideoFrame: vi.fn(),
}));

vi.mock("@/features/photobooth/services/PhotoStripRenderer", () => ({
  renderPhotoStrip: vi.fn(),
}));

const captureMock = vi.mocked(captureVideoFrame);
const renderMock = vi.mocked(renderPhotoStrip);

function makePhoto(index: number, sessionId = "session-1"): CapturedPhoto {
  return {
    id: `photo-${index}`,
    blob: new Blob(["image"], { type: "image/jpeg" }),
    thumbnail: new Blob(["thumb"], { type: "image/jpeg" }),
    width: 800,
    height: 600,
    mimeType: "image/jpeg",
    fileSize: 5,
    createdAt: 1000 + index,
    sessionId,
  };
}

const fakeVideo = { videoWidth: 1280, videoHeight: 960 } as HTMLVideoElement;
const fakeService = { setCapturing: vi.fn() } as unknown as CameraService;

function renderSession(repo: InMemoryStorageRepository) {
  const wrapper = ({ children }: { children: ReactNode }) =>
    createElement(StorageContext.Provider, { value: repo }, children);
  return renderHook(() => usePhotoboothSession(fakeService), { wrapper });
}

let photoCounter = 0;

beforeEach(() => {
  photoCounter = 0;
  usePhotoboothStore.getState().setSelectedLayout("4");
  usePhotoboothStore.getState().setIsCapturing(false);
  useSessionDraftStore.getState().clearDraft();
  captureMock.mockReset();
  renderMock.mockReset();
  captureMock.mockImplementation(async ({ sessionId }) => makePhoto(photoCounter++, sessionId));
  renderMock.mockResolvedValue(new Blob(["strip"], { type: "image/png" }));
});

describe("usePhotoboothSession", () => {
  it("captures a photo, stores it in the session, and persists it immediately", async () => {
    const repo = new InMemoryStorageRepository();
    const { result } = renderSession(repo);

    let photo: CapturedPhoto | null = null;
    await act(async () => {
      photo = await result.current.captureSlot({
        video: fakeVideo,
        slotIndex: 0,
        mirror: true,
      });
    });

    expect(photo).not.toBeNull();
    const stored = usePhotoboothStore.getState().session.capturedPhotos[0];
    expect(stored?.id).toBe(photo!.id);
    expect(await repo.getPhoto(photo!.id)).toBeDefined();
    expect(result.current.sessionErrorKey).toBeNull();
  });

  it("prevents overlapping capture events", async () => {
    const repo = new InMemoryStorageRepository();
    let resolveCapture!: (photo: CapturedPhoto) => void;
    captureMock.mockImplementation(
      () =>
        new Promise<CapturedPhoto>((resolve) => {
          resolveCapture = resolve;
        }),
    );
    const { result } = renderSession(repo);

    let firstPromise!: Promise<CapturedPhoto | null>;
    act(() => {
      firstPromise = result.current.captureSlot({
        video: fakeVideo,
        slotIndex: 0,
        mirror: false,
      });
    });

    let second: CapturedPhoto | null = null;
    await act(async () => {
      second = await result.current.captureSlot({
        video: fakeVideo,
        slotIndex: 1,
        mirror: false,
      });
    });
    expect(second).toBeNull();

    await act(async () => {
      resolveCapture(makePhoto(0));
      await firstPromise;
    });
    expect(usePhotoboothStore.getState().session.capturedPhotos[0]).not.toBeNull();
    expect(usePhotoboothStore.getState().session.capturedPhotos[1]).toBeNull();
  });

  it("removes a photo from the session and deletes its stored asset", async () => {
    const repo = new InMemoryStorageRepository();
    const { result } = renderSession(repo);

    await act(async () => {
      await result.current.captureSlot({ video: fakeVideo, slotIndex: 0, mirror: false });
    });
    const photo = usePhotoboothStore.getState().session.capturedPhotos[0]!;

    act(() => {
      result.current.removeSlot(0);
    });

    expect(usePhotoboothStore.getState().session.capturedPhotos[0]).toBeNull();
    await waitFor(async () => {
      expect(await repo.getPhoto(photo.id)).toBeUndefined();
    });
  });

  it("composes and saves a single-photo memory with session metadata", async () => {
    const repo = new InMemoryStorageRepository();
    const { result } = renderSession(repo);

    act(() => {
      result.current.changeLayout("1");
    });
    await act(async () => {
      await result.current.captureSlot({ video: fakeVideo, slotIndex: 0, mirror: false });
    });

    let memoryId: string | null = null;
    await act(async () => {
      memoryId = await result.current.confirmAndSaveLocally("Test Strip");
    });

    expect(memoryId).toBeTruthy();
    const memories = await repo.listMemories();
    expect(memories).toHaveLength(1);
    expect(memories[0]?.title).toBe("Test Strip");
    expect(memories[0]?.sessionMetadata?.layout).toBe("1");
    expect(memories[0]?.sessionMetadata?.photoCount).toBe(1);
    expect(useSessionDraftStore.getState().present?.layout).toBe("1");
    expect(await repo.getDraft("active-photobooth")).toBeUndefined();
  });

  it("keeps the draft recoverable when saving hits a quota error", async () => {
    const repo = new InMemoryStorageRepository();
    const { result } = renderSession(repo);

    act(() => {
      result.current.changeLayout("1");
    });
    await act(async () => {
      await result.current.captureSlot({ video: fakeVideo, slotIndex: 0, mirror: false });
    });
    vi.spyOn(repo, "putMemory").mockRejectedValueOnce(new QuotaExceededStorageError());

    let memoryId: string | null = null;
    await act(async () => {
      memoryId = await result.current.confirmAndSaveLocally("Test Strip");
    });

    expect(memoryId).toBeNull();
    expect(result.current.sessionErrorKey).toBe("errors:storage.quotaExceeded");
    expect(await repo.getDraft("active-photobooth")).toBeDefined();
    expect(await repo.listMemories()).toHaveLength(0);
  });

  it("auto-saves a draft and restores it on the next mount", async () => {
    const repo = new InMemoryStorageRepository();
    const first = renderSession(repo);

    await act(async () => {
      await first.result.current.captureSlot({
        video: fakeVideo,
        slotIndex: 0,
        mirror: false,
      });
    });

    await waitFor(
      async () => {
        expect(await repo.getDraft("active-photobooth")).toBeDefined();
      },
      { timeout: 1500 },
    );
    first.unmount();

    usePhotoboothStore.getState().setSelectedLayout("4");
    renderSession(repo);

    await waitFor(
      () => {
        expect(usePhotoboothStore.getState().session.capturedPhotos[0]).not.toBeNull();
      },
      { timeout: 1500 },
    );
    expect(usePhotoboothStore.getState().session.selectedLayout).toBe("4");
  });

  it("locks layout changes once photos exist", async () => {
    const repo = new InMemoryStorageRepository();
    const { result } = renderSession(repo);

    await act(async () => {
      await result.current.captureSlot({ video: fakeVideo, slotIndex: 0, mirror: false });
    });

    let changed = true;
    act(() => {
      changed = result.current.changeLayout("2");
    });
    expect(changed).toBe(false);
    expect(usePhotoboothStore.getState().session.selectedLayout).toBe("4");
  });
});
