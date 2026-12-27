import { create } from "zustand";
import type { StorageStatus } from "@/domain/models/creative";

export type ToastType = "success" | "warning" | "error" | "info";

export interface ToastItem {
  id: string;
  type: ToastType;
  message: string;
}

export interface UiState {
  toasts: ToastItem[];
  isExportModalOpen: boolean;
  isMobileMoreOpen: boolean;
  storageStatus: StorageStatus;

  pushToast: (toast: Omit<ToastItem, "id">) => void;
  dismissToast: (id: string) => void;
  setExportModalOpen: (open: boolean) => void;
  setMobileMoreOpen: (open: boolean) => void;
  setStorageStatus: (status: StorageStatus) => void;
}

export const useUiStore = create<UiState>((set) => ({
  toasts: [],
  isExportModalOpen: false,
  isMobileMoreOpen: false,
  storageStatus: {
    mode: "indexeddb",
    available: true,
    usageBytes: null,
    quotaBytes: null,
    usageRatio: null,
    isNearQuota: false,
  },

  pushToast: (toast) =>
    set((state) => ({
      toasts: [...state.toasts, { ...toast, id: crypto.randomUUID() }].slice(-4),
    })),

  dismissToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),

  setExportModalOpen: (isExportModalOpen) => set({ isExportModalOpen }),
  setMobileMoreOpen: (isMobileMoreOpen) => set({ isMobileMoreOpen }),
  setStorageStatus: (storageStatus) => set({ storageStatus }),
}));
