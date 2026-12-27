import { APP_CONFIG } from "@/app/config/appConfig";
import type { StorageStatus } from "@/domain/models/creative";
import type { StorageRepository } from "@/domain/repositories/storageRepository";
import { openNoelDatabase } from "@/infrastructure/database/noelDb";
import {
  IndexedDbStorageRepository,
  InMemoryStorageRepository,
} from "@/infrastructure/repositories/indexedDbStorageRepository";

export interface StorageRuntime {
  repository: StorageRepository;
  status: StorageStatus;
}

export async function estimateStorageUsage(): Promise<{
  usageBytes: number | null;
  quotaBytes: number | null;
  usageRatio: number | null;
  isNearQuota: boolean;
}> {
  if (typeof navigator !== "undefined" && navigator.storage?.estimate) {
    try {
      const estimate = await navigator.storage.estimate();
      const usageBytes = estimate.usage ?? null;
      const quotaBytes = estimate.quota ?? null;
      const usageRatio =
        usageBytes !== null && quotaBytes !== null && quotaBytes > 0
          ? usageBytes / quotaBytes
          : null;
      const isNearQuota =
        usageRatio !== null
          ? usageRatio >= APP_CONFIG.storageWarningThresholdRatio
          : usageBytes !== null && usageBytes >= APP_CONFIG.storageFallbackWarningBytes;
      return { usageBytes, quotaBytes, usageRatio, isNearQuota };
    } catch {
      return { usageBytes: null, quotaBytes: null, usageRatio: null, isNearQuota: false };
    }
  }
  return { usageBytes: null, quotaBytes: null, usageRatio: null, isNearQuota: false };
}

export async function initializeStorage(): Promise<StorageRuntime> {
  try {
    const db = await openNoelDatabase();
    const repository = new IndexedDbStorageRepository(db);
    const estimate = await estimateStorageUsage();

    return {
      repository,
      status: {
        mode: "indexeddb",
        available: true,
        ...estimate,
      },
    };
  } catch (error) {
    const isUnavailable = error instanceof Error && error.message === "INDEXEDDB_UNAVAILABLE";
    if (import.meta.env.DEV) {
      console.warn("[Storage] Falling back to in-memory storage:", error);
    }
    return {
      repository: new InMemoryStorageRepository(),
      status: {
        mode: "memory-fallback",
        available: false,
        usageBytes: null,
        quotaBytes: null,
        usageRatio: null,
        isNearQuota: false,
        errorReason: isUnavailable ? "unavailable" : "init_failed",
      },
    };
  }
}
