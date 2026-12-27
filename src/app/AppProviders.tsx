import { useEffect, useState, type ReactNode } from "react";
import { MotionConfig } from "framer-motion";
import { I18nextProvider } from "react-i18next";
import { StorageContext, StorageReadyContext } from "@/app/storageContext";
import { ErrorBoundary } from "@/components/shared/ErrorBoundary";
import { ToastRegion } from "@/components/shared/ToastRegion";
import type { StorageRepository } from "@/domain/repositories/storageRepository";
import i18n from "@/i18n";
import { InMemoryStorageRepository } from "@/infrastructure/repositories/indexedDbStorageRepository";
import { initializeStorage } from "@/infrastructure/storage/storageBootstrap";
import { useUiStore } from "@/stores/uiStore";

export function AppProviders({ children }: { children: ReactNode }) {
  const [repository, setRepository] = useState<StorageRepository>(
    () => new InMemoryStorageRepository(),
  );
  // Until the real store is open, `repository` is a temporary empty one. Pages that read or
  // write data wait for this flag (see `StorageGate`); the shell and Home render at once.
  const [storageReady, setStorageReady] = useState(false);
  const setStorageStatus = useUiStore((s) => s.setStorageStatus);

  useEffect(() => {
    let mounted = true;
    void initializeStorage()
      .then((runtime) => {
        if (!mounted) return;
        setStorageStatus(runtime.status);
        setRepository(runtime.repository);
        setStorageReady(true);
      })
      .catch(() => {
        if (mounted) setStorageReady(true);
      });
    return () => {
      mounted = false;
    };
  }, [setStorageStatus]);

  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <I18nextProvider i18n={i18n}>
          <StorageReadyContext.Provider value={storageReady}>
            <StorageContext.Provider value={repository}>
              {children}
              <ToastRegion />
            </StorageContext.Provider>
          </StorageReadyContext.Provider>
        </I18nextProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
