import { createContext, useContext } from "react";
import type { StorageRepository } from "@/domain/repositories/storageRepository";
import { InMemoryStorageRepository } from "@/infrastructure/repositories/indexedDbStorageRepository";

export const StorageContext = createContext<StorageRepository>(new InMemoryStorageRepository());

export function useStorageRepository(): StorageRepository {
  return useContext(StorageContext);
}

/** False only while the real store is still opening. Defaults to true for isolated renders. */
export const StorageReadyContext = createContext(true);
