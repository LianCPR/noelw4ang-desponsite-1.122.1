import { useCallback, useEffect, useRef, useState } from "react";
import { useStorageRepository } from "@/app/storageContext";
import type { CreativeProject, DraftRecord, MemoryItemRecord } from "@/domain/models/creative";
import i18n from "@/i18n";
import { QuotaExceededStorageError } from "@/infrastructure/repositories/indexedDbStorageRepository";
import { estimateStorageUsage } from "@/infrastructure/storage/storageBootstrap";
import { usePhotoboothStore } from "@/stores/photoboothStore";
import { useSessionDraftStore } from "@/stores/sessionDraftStore";
import { useUiStore } from "@/stores/uiStore";
import { PHOTOBOOTH_LAYOUTS } from "../domain/photobooth.layouts";
import type {
  CapturedPhoto,
  PhotoboothLayoutId,
  PhotoboothSession,
} from "../domain/photobooth.types";
import { CameraService, cameraService } from "../services/CameraService";
import { captureVideoFrame } from "../services/PhotoCaptureService";
import { renderPhotoStrip } from "../services/PhotoStripRenderer";
import { getCameraErrorInfo } from "../utils/cameraErrors";

const DRAFT_AUTOSAVE_DELAY_MS = 500;
const PHOTOBOOTH_DRAFT_ID: DraftRecord["id"] = "active-photobooth";

function buildProject(session: PhotoboothSession): CreativeProject {
  return {
    id: session.sessionId,
    kind: session.selectedLayout === "1" ? "single" : "strip",
    layout: session.selectedLayout,
    frameId: "classic-01",
    filterId: "original",
    backgroundId: "cream",
    slots: session.capturedPhotos.map((photo, idx) => ({
      slotId: `slot-${idx}`,
      photoAssetId: photo?.id ?? null,
      cropTransform: { x: 0, y: 0, scale: 1, rotation: 0 },
    })),
    stickers: [],
    texts: [],
    updatedAt: Date.now(),
  };
}

function getLocale(): string {
  return i18n.language === "vi" ? "vi-VN" : "en-US";
}

function validPhotosOf(session: PhotoboothSession): CapturedPhoto[] {
  return session.capturedPhotos.filter((photo): photo is CapturedPhoto => photo !== null);
}

export function usePhotoboothSession(service: CameraService = cameraService) {
  const session = usePhotoboothStore((s) => s.session);
  const setSelectedLayout = usePhotoboothStore((s) => s.setSelectedLayout);
  const setCapturedPhoto = usePhotoboothStore((s) => s.setCapturedPhoto);
  const removeCapturedPhoto = usePhotoboothStore((s) => s.removeCapturedPhoto);
  const setSessionStatus = usePhotoboothStore((s) => s.setSessionStatus);
  const startStoreSession = usePhotoboothStore((s) => s.startSession);
  const resetStoreSession = usePhotoboothStore((s) => s.resetSession);
  const setIsCapturing = usePhotoboothStore((s) => s.setIsCapturing);
  const setProject = useSessionDraftStore((s) => s.setProject);
  const setStorageStatus = useUiStore((s) => s.setStorageStatus);
  const storageRepo = useStorageRepository();

  const [composedStripBlob, setComposedStripBlob] = useState<Blob | null>(null);
  const [isComposing, setIsComposing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [savedMemoryId, setSavedMemoryId] = useState<string | null>(null);
  const [sessionErrorKey, setSessionErrorKey] = useState<string | null>(null);

  const captureLockRef = useRef(false);
  const savingRef = useRef(false);
  const draftTimerRef = useRef<number | null>(null);
  const draftSavedRef = useRef(false);
  const storageRepoRef = useRef(storageRepo);
  const savedMemoryIdRef = useRef<string | null>(null);

  useEffect(() => {
    storageRepoRef.current = storageRepo;
  }, [storageRepo]);

  useEffect(() => {
    savedMemoryIdRef.current = savedMemoryId;
  }, [savedMemoryId]);

  // Restore an interrupted photobooth draft when IndexedDB becomes available.
  useEffect(() => {
    let cancelled = false;

    const restoreDraft = async () => {
      if (savedMemoryIdRef.current) return;
      const current = usePhotoboothStore.getState().session;
      if (current.capturedPhotos.some((photo) => photo !== null)) return;

      try {
        const draft = await storageRepo.getDraft(PHOTOBOOTH_DRAFT_ID);
        if (!draft || cancelled) return;

        const layout = draft.project.layout;
        if (layout === "free") return;

        const restoredPhotos = await Promise.all(
          draft.project.slots.map(async (slot) => {
            if (!slot.photoAssetId) return null;
            const asset = await storageRepo.getPhoto(slot.photoAssetId);
            if (!asset) return null;
            return {
              id: asset.id,
              blob: asset.originalBlob,
              thumbnail: asset.thumbnailBlob,
              width: asset.width,
              height: asset.height,
              mimeType: asset.originalBlob.type || "image/jpeg",
              fileSize: asset.originalBlob.size,
              createdAt: asset.createdAt,
              sessionId: draft.project.id,
            } satisfies CapturedPhoto;
          }),
        );

        if (cancelled) return;
        if (!restoredPhotos.some((photo) => photo !== null)) {
          await storageRepo.deleteDraft(PHOTOBOOTH_DRAFT_ID).catch(() => {});
          return;
        }

        const count = PHOTOBOOTH_LAYOUTS[layout].photoCount;
        const padded: (CapturedPhoto | null)[] = Array.from(
          { length: count },
          (_, index) => restoredPhotos[index] ?? null,
        );
        const firstEmpty = padded.findIndex((photo) => photo === null);
        const allFilled = firstEmpty === -1;

        usePhotoboothStore.setState({
          selectedLayout: layout,
          capturedAssetIds: padded.map((photo) => photo?.id ?? null),
          session: {
            sessionId: draft.project.id,
            selectedLayout: layout,
            capturedPhotos: padded,
            currentCaptureIndex: allFilled ? count - 1 : firstEmpty,
            createdAt: draft.project.updatedAt,
            status: allFilled ? "reviewing" : "preparing",
          },
        });
        draftSavedRef.current = true;
      } catch {
        // Draft restore is best-effort; the user can still start a fresh session.
      }
    };

    void restoreDraft();
    return () => {
      cancelled = true;
    };
  }, [storageRepo]);

  // Debounced draft auto-save while a session has captured photos.
  useEffect(() => {
    if (savedMemoryId) return;
    if (!session.capturedPhotos.some((photo) => photo !== null)) return;

    if (draftTimerRef.current !== null) {
      window.clearTimeout(draftTimerRef.current);
    }

    draftTimerRef.current = window.setTimeout(() => {
      const project = buildProject(session);
      void storageRepo
        .putDraft({
          id: PHOTOBOOTH_DRAFT_ID,
          project,
          updatedAt: Date.now(),
        })
        .then(() => {
          draftSavedRef.current = true;
        })
        .catch(() => {
          draftSavedRef.current = false;
        });
    }, DRAFT_AUTOSAVE_DELAY_MS);

    return () => {
      if (draftTimerRef.current !== null) {
        window.clearTimeout(draftTimerRef.current);
        draftTimerRef.current = null;
      }
    };
  }, [session, savedMemoryId, storageRepo]);

  // On unmount, flush a final draft so captured photos stay referenced.
  useEffect(() => {
    return () => {
      if (draftTimerRef.current !== null) {
        window.clearTimeout(draftTimerRef.current);
        draftTimerRef.current = null;
      }
      if (savedMemoryIdRef.current) return;

      const current = usePhotoboothStore.getState().session;
      const photos = validPhotosOf(current);
      if (photos.length === 0) return;

      const project = buildProject(current);
      void storageRepoRef.current
        .putDraft({
          id: PHOTOBOOTH_DRAFT_ID,
          project,
          updatedAt: Date.now(),
        })
        .catch(() => {
          for (const photo of photos) {
            void storageRepoRef.current.deletePhoto(photo.id).catch(() => {});
          }
        });
    };
  }, []);

  const clearError = useCallback(() => {
    setSessionErrorKey(null);
  }, []);

  const changeLayout = useCallback(
    (layout: PhotoboothLayoutId): boolean => {
      const current = usePhotoboothStore.getState().session;
      if (
        captureLockRef.current ||
        current.capturedPhotos.some((photo) => photo !== null) ||
        current.status === "capturing" ||
        current.status === "countdown"
      ) {
        return false;
      }
      setSelectedLayout(layout);
      setComposedStripBlob(null);
      setSavedMemoryId(null);
      setSessionErrorKey(null);
      draftSavedRef.current = false;
      return true;
    },
    [setSelectedLayout],
  );

  const startSession = useCallback(() => {
    const current = usePhotoboothStore.getState().session;
    if (current.capturedPhotos.some((photo) => photo !== null)) return;
    startStoreSession();
  }, [startStoreSession]);

  const captureSlot = useCallback(
    async (options: {
      video: HTMLVideoElement;
      slotIndex: number;
      mirror: boolean;
    }): Promise<CapturedPhoto | null> => {
      if (captureLockRef.current) return null;

      const current = usePhotoboothStore.getState().session;
      if (
        options.slotIndex < 0 ||
        options.slotIndex >= current.capturedPhotos.length ||
        !options.video ||
        options.video.videoWidth <= 0 ||
        options.video.videoHeight <= 0
      ) {
        setSessionErrorKey(getCameraErrorInfo("CAPTURE_FAILED").messageKey);
        setSessionStatus("error");
        return null;
      }

      captureLockRef.current = true;
      setSessionErrorKey(null);
      service.setCapturing(true);
      setIsCapturing(true);
      setSessionStatus("capturing");

      try {
        const photo = await captureVideoFrame({
          video: options.video,
          sessionId: current.sessionId,
          mirror: options.mirror,
        });

        setComposedStripBlob(null);
        setSavedMemoryId(null);
        setCapturedPhoto(options.slotIndex, photo);

        try {
          await storageRepo.putPhoto({
            id: photo.id,
            originalBlob: photo.blob,
            thumbnailBlob: photo.thumbnail,
            width: photo.width,
            height: photo.height,
            source: "camera",
            createdAt: photo.createdAt,
          });
        } catch (error) {
          if (error instanceof QuotaExceededStorageError) {
            setSessionErrorKey(getCameraErrorInfo("QUOTA_EXCEEDED").messageKey);
          } else {
            setSessionErrorKey(getCameraErrorInfo("STORAGE_FAILED").messageKey);
          }
        }

        return photo;
      } catch {
        setSessionErrorKey(getCameraErrorInfo("CAPTURE_FAILED").messageKey);
        setSessionStatus("error");
        return null;
      } finally {
        captureLockRef.current = false;
        service.setCapturing(false);
        setIsCapturing(false);
      }
    },
    [service, setCapturedPhoto, setIsCapturing, setSessionStatus, storageRepo],
  );

  const removeSlot = useCallback(
    (slotIndex: number) => {
      if (savedMemoryIdRef.current || captureLockRef.current) return;
      const current = usePhotoboothStore.getState().session;
      const photo = current.capturedPhotos[slotIndex];
      if (!photo) return;

      removeCapturedPhoto(slotIndex);
      setComposedStripBlob(null);
      setSavedMemoryId(null);
      setSessionErrorKey(null);
      void storageRepo.deletePhoto(photo.id).catch(() => {});
    },
    [removeCapturedPhoto, storageRepo],
  );

  const restartSession = useCallback(() => {
    if (captureLockRef.current) return;
    const current = usePhotoboothStore.getState().session;
    const photos = validPhotosOf(current);

    if (!savedMemoryIdRef.current) {
      for (const photo of photos) {
        void storageRepo.deletePhoto(photo.id).catch(() => {});
      }
    }

    void storageRepo.deleteDraft(PHOTOBOOTH_DRAFT_ID).catch(() => {});
    draftSavedRef.current = false;
    resetStoreSession();
    setComposedStripBlob(null);
    setSavedMemoryId(null);
    setSessionErrorKey(null);
  }, [resetStoreSession, storageRepo]);

  const composeStrip = useCallback(async (dateLabel?: string): Promise<Blob | null> => {
    const current = usePhotoboothStore.getState().session;
    const validPhotos = validPhotosOf(current);
    const required = PHOTOBOOTH_LAYOUTS[current.selectedLayout].photoCount;
    if (validPhotos.length < required) {
      return null;
    }

    setSessionErrorKey(null);
    setIsComposing(true);
    try {
      const blob = await renderPhotoStrip({
        layoutId: current.selectedLayout,
        photos: validPhotos,
        dateLabel,
        locale: getLocale(),
      });
      if (!blob || blob.size <= 0) {
        throw new Error("RENDER_FAILED");
      }
      setComposedStripBlob(blob);
      return blob;
    } catch {
      setSessionErrorKey(getCameraErrorInfo("RENDER_FAILED").messageKey);
      return null;
    } finally {
      setIsComposing(false);
    }
  }, []);

  const confirmAndSaveLocally = useCallback(
    async (title: string): Promise<string | null> => {
      if (savingRef.current) return null;
      if (savedMemoryIdRef.current) return savedMemoryIdRef.current;

      const current = usePhotoboothStore.getState().session;
      const validPhotos = validPhotosOf(current);
      const required = PHOTOBOOTH_LAYOUTS[current.selectedLayout].photoCount;
      if (validPhotos.length < required) {
        return null;
      }

      savingRef.current = true;
      setIsSaving(true);
      setSessionErrorKey(null);

      const writtenPhotoIds: string[] = [];
      let project: CreativeProject | null = null;

      try {
        const stripBlob = composedStripBlob ?? (await composeStrip());
        if (!stripBlob) {
          return null;
        }

        for (const photo of validPhotos) {
          const existing = await storageRepo.getPhoto(photo.id);
          await storageRepo.putPhoto({
            id: photo.id,
            originalBlob: photo.blob,
            thumbnailBlob: photo.thumbnail,
            width: photo.width,
            height: photo.height,
            source: "camera",
            createdAt: photo.createdAt,
          });
          if (!existing) {
            writtenPhotoIds.push(photo.id);
          }
        }

        project = buildProject(current);
        const memoryId = crypto.randomUUID();
        const memory: MemoryItemRecord = {
          id: memoryId,
          title,
          caption: "",
          projectSnapshot: project,
          renderedPreviewBlob: stripBlob,
          createdAt: Date.now(),
          updatedAt: Date.now(),
          sessionMetadata: {
            sessionId: current.sessionId,
            layout: current.selectedLayout,
            photoCount: validPhotos.length,
            capturedAt: current.createdAt,
            mimeTypes: validPhotos.map((photo) => photo.mimeType),
          },
        };
        await storageRepo.putMemory(memory);
        await storageRepo.deleteDraft(PHOTOBOOTH_DRAFT_ID).catch(() => {});
        draftSavedRef.current = false;

        setProject(project);
        setSavedMemoryId(memoryId);
        savedMemoryIdRef.current = memoryId;
        setSessionStatus("completed");

        const estimate = await estimateStorageUsage();
        const prevStatus = useUiStore.getState().storageStatus;
        setStorageStatus({ ...prevStatus, ...estimate });

        return memoryId;
      } catch (error) {
        // Keep the session recoverable in a draft. Only remove photos that
        // were written during this failed save attempt if the draft also fails.
        if (project) {
          try {
            await storageRepo.putDraft({
              id: PHOTOBOOTH_DRAFT_ID,
              project,
              updatedAt: Date.now(),
            });
            draftSavedRef.current = true;
          } catch {
            for (const id of writtenPhotoIds) {
              await storageRepo.deletePhoto(id).catch(() => {});
            }
          }
        } else {
          for (const id of writtenPhotoIds) {
            await storageRepo.deletePhoto(id).catch(() => {});
          }
        }

        if (error instanceof QuotaExceededStorageError) {
          setSessionErrorKey(getCameraErrorInfo("QUOTA_EXCEEDED").messageKey);
        } else {
          setSessionErrorKey(getCameraErrorInfo("STORAGE_FAILED").messageKey);
        }
        return null;
      } finally {
        savingRef.current = false;
        setIsSaving(false);
      }
    },
    [composedStripBlob, composeStrip, setProject, setSessionStatus, setStorageStatus, storageRepo],
  );

  return {
    session,
    composedStripBlob,
    isComposing,
    isSaving,
    savedMemoryId,
    sessionErrorKey,
    clearError,
    changeLayout,
    startSession,
    captureSlot,
    removeSlot,
    restartSession,
    composeStrip,
    confirmAndSaveLocally,
  };
}
