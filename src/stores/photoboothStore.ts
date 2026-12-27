import { create } from "zustand";
import type {
  CapturedPhoto,
  CountdownOption,
  PhotoboothLayoutId,
  PhotoboothSession,
  SessionStatus,
} from "@/features/photobooth/domain/photobooth.types";

export type CameraPermissionState =
  "idle" | "requesting" | "granted" | "denied" | "unavailable" | "error";

const slotCountForLayout = (layout: PhotoboothLayoutId): number => Number(layout);

export function createInitialPhotoboothSession(layout: PhotoboothLayoutId): PhotoboothSession {
  const count = slotCountForLayout(layout);
  return {
    sessionId: crypto.randomUUID(),
    selectedLayout: layout,
    capturedPhotos: Array<CapturedPhoto | null>(count).fill(null),
    currentCaptureIndex: 0,
    createdAt: Date.now(),
    status: "idle",
  };
}

export interface PhotoboothState {
  permissionState: CameraPermissionState;
  selectedLayout: PhotoboothLayoutId;
  activeDeviceId: string | null;
  mirrorPreview: boolean;
  countdownSeconds: CountdownOption;
  isCapturing: boolean;
  capturedAssetIds: (string | null)[];
  session: PhotoboothSession;

  setPermissionState: (state: CameraPermissionState) => void;
  setSelectedLayout: (layout: PhotoboothLayoutId) => void;
  setActiveDeviceId: (deviceId: string | null) => void;
  setMirrorPreview: (mirror: boolean) => void;
  setCountdownSeconds: (seconds: CountdownOption) => void;
  setIsCapturing: (capturing: boolean) => void;
  setCapturedSlot: (index: number, assetId: string | null) => void;
  setSessionStatus: (status: SessionStatus) => void;
  setCurrentCaptureIndex: (index: number) => void;
  setCapturedPhoto: (index: number, photo: CapturedPhoto) => void;
  removeCapturedPhoto: (index: number) => void;
  startSession: () => void;
  resetSession: () => void;
}

export const usePhotoboothStore = create<PhotoboothState>((set) => ({
  permissionState: "idle",
  selectedLayout: "4",
  activeDeviceId: null,
  mirrorPreview: true,
  countdownSeconds: 3,
  isCapturing: false,
  capturedAssetIds: Array(4).fill(null),
  session: createInitialPhotoboothSession("4"),

  setPermissionState: (permissionState) => set({ permissionState }),
  setSelectedLayout: (selectedLayout) =>
    set({
      selectedLayout,
      capturedAssetIds: Array(slotCountForLayout(selectedLayout)).fill(null),
      session: createInitialPhotoboothSession(selectedLayout),
    }),
  setActiveDeviceId: (activeDeviceId) => set({ activeDeviceId }),
  setMirrorPreview: (mirrorPreview) => set({ mirrorPreview }),
  setCountdownSeconds: (countdownSeconds) => set({ countdownSeconds }),
  setIsCapturing: (isCapturing) => set({ isCapturing }),
  setCapturedSlot: (index, assetId) =>
    set((state) => {
      const next = [...state.capturedAssetIds];
      next[index] = assetId;
      return { capturedAssetIds: next };
    }),
  setSessionStatus: (status) =>
    set((state) => ({
      session: { ...state.session, status },
    })),
  setCurrentCaptureIndex: (currentCaptureIndex) =>
    set((state) => ({
      session: { ...state.session, currentCaptureIndex },
    })),
  setCapturedPhoto: (index, photo) =>
    set((state) => {
      const nextPhotos = [...state.session.capturedPhotos];
      nextPhotos[index] = photo;
      const nextEmpty = nextPhotos.findIndex((item) => item === null);
      const allFilled = nextEmpty === -1;
      const nextAssetIds = nextPhotos.map((item) => item?.id ?? null);
      return {
        capturedAssetIds: nextAssetIds,
        session: {
          ...state.session,
          capturedPhotos: nextPhotos,
          currentCaptureIndex: allFilled ? nextPhotos.length - 1 : nextEmpty,
          status: allFilled ? "reviewing" : "preparing",
        },
      };
    }),
  removeCapturedPhoto: (index) =>
    set((state) => {
      const nextPhotos = [...state.session.capturedPhotos];
      nextPhotos[index] = null;
      const firstEmpty = nextPhotos.findIndex((item) => item === null);
      return {
        capturedAssetIds: nextPhotos.map((item) => item?.id ?? null),
        session: {
          ...state.session,
          capturedPhotos: nextPhotos,
          currentCaptureIndex: firstEmpty === -1 ? index : firstEmpty,
          status: "preparing",
        },
      };
    }),
  startSession: () =>
    set((state) => ({
      session: { ...state.session, status: "preparing" },
    })),
  resetSession: () =>
    set((state) => ({
      isCapturing: false,
      capturedAssetIds: Array(slotCountForLayout(state.selectedLayout)).fill(null),
      session: createInitialPhotoboothSession(state.selectedLayout),
    })),
}));
