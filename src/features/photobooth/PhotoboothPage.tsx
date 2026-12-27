import { useCallback, useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { Button, Card, Container, Typography } from "@/components/ui";
import { usePhotoboothStore } from "@/stores/photoboothStore";
import { useUiStore } from "@/stores/uiStore";
import { CameraControls } from "./components/CameraControls";
import { CameraPermissionScreen } from "./components/CameraPermissionScreen";
import { CameraPreview } from "./components/CameraPreview";
import { ShutterButton } from "./components/ShutterButton";
import { CameraStatus } from "./components/CameraStatus";
import { CaptureProgress } from "./components/CaptureProgress";
import { ConfirmDialog } from "./components/ConfirmDialog";
import { LayoutSelector } from "./components/LayoutSelector";
import { PhotoReview } from "./components/PhotoReview";
import { SessionCompleteView } from "./components/SessionCompleteView";
import type { CountdownOption, PhotoboothLayoutId } from "./domain/photobooth.types";
import { useCamera } from "./hooks/useCamera";
import { useCountdown } from "./hooks/useCountdown";
import { usePhotoboothSession } from "./hooks/usePhotoboothSession";
import { getCameraErrorInfo } from "./utils/cameraErrors";

type ConfirmState = { type: "restart" } | { type: "remove"; index: number };

export default function PhotoboothPage() {
  const { t } = useTranslation(["photobooth", "errors", "common"]);
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion() ?? false;

  const camera = useCamera();
  const countdown = useCountdown();
  const sessionApi = usePhotoboothSession();

  const {
    status,
    devices,
    activeDeviceId,
    activeFacing,
    error,
    videoRef,
    videoElement,
    isSupported,
    requestCamera,
    switchCamera,
    selectDevice,
    stopCamera,
  } = camera;
  const { secondsLeft, isCountingDown, startCountdown, cancelCountdown } = countdown;
  const {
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
  } = sessionApi;

  const mirrorPreview = usePhotoboothStore((s) => s.mirrorPreview);
  const setMirrorPreview = usePhotoboothStore((s) => s.setMirrorPreview);
  const countdownSeconds = usePhotoboothStore((s) => s.countdownSeconds);
  const setCountdownSeconds = usePhotoboothStore((s) => s.setCountdownSeconds);
  const setPermissionState = usePhotoboothStore((s) => s.setPermissionState);
  const setActiveDeviceId = usePhotoboothStore((s) => s.setActiveDeviceId);
  const setSessionStatus = usePhotoboothStore((s) => s.setSessionStatus);
  const isCapturing = usePhotoboothStore((s) => s.isCapturing);
  const storageStatus = useUiStore((s) => s.storageStatus);

  const [showReview, setShowReview] = useState(false);
  const [reviewIndex, setReviewIndex] = useState(0);
  const [retakeIndex, setRetakeIndex] = useState<number | null>(null);
  const [flash, setFlash] = useState(false);
  const [confirmState, setConfirmState] = useState<ConfirmState | null>(null);

  const userBackedRef = useRef(false);
  const flashTimerRef = useRef<number | null>(null);

  const hasPhotos = session.capturedPhotos.some((photo) => photo !== null);
  const allFilled = session.capturedPhotos.every((photo) => photo !== null);
  const nextEmptyIndex = session.capturedPhotos.findIndex((photo) => photo === null);
  const effectiveMirror = activeFacing === "environment" ? false : mirrorPreview;
  const cameraError = error ?? (!isSupported ? getCameraErrorInfo("UNSUPPORTED") : null);
  const canCapture = status === "ready" && !isCapturing && !isCountingDown && !isSaving;

  const captureLabel =
    retakeIndex !== null
      ? t("photobooth:controls.retakePhoto", { index: retakeIndex + 1 })
      : allFilled
        ? t("photobooth:controls.reviewPhotos")
        : t("photobooth:controls.captureNext", {
            current: (nextEmptyIndex === -1 ? 0 : nextEmptyIndex) + 1,
            total: session.capturedPhotos.length,
          });

  const showComplete = savedMemoryId !== null;
  const showReviewView = !showComplete && showReview && allFilled;
  const showCaptureStage =
    status === "initializing" || status === "ready" || status === "capturing";
  const showPermissionScreen = !showComplete && !showReviewView && !showCaptureStage;
  const safeReviewIndex = Math.min(
    Math.max(reviewIndex, 0),
    Math.max(session.capturedPhotos.length - 1, 0),
  );

  useEffect(() => {
    setActiveDeviceId(activeDeviceId);
    if (status === "requesting" || status === "initializing") {
      setPermissionState("requesting");
    } else if (status === "ready" || status === "capturing") {
      setPermissionState("granted");
    } else if (status === "unsupported") {
      setPermissionState("unavailable");
    } else if (status === "error") {
      if (error?.code === "NOT_ALLOWED") {
        setPermissionState("denied");
      } else if (error?.code === "NOT_FOUND" || error?.code === "UNSUPPORTED") {
        setPermissionState("unavailable");
      } else {
        setPermissionState("error");
      }
    } else if (status === "idle") {
      setPermissionState("idle");
    }
  }, [status, activeDeviceId, error, setActiveDeviceId, setPermissionState]);

  useEffect(() => {
    if ((status === "ready" || status === "capturing") && session.status === "idle") {
      startSession();
    }
  }, [status, session.status, startSession]);

  useEffect(() => {
    if (status !== "ready" && status !== "capturing" && isCountingDown) {
      cancelCountdown();
    }
  }, [status, isCountingDown, cancelCountdown]);

  useEffect(() => {
    if (session.status === "reviewing" && !userBackedRef.current && !savedMemoryId) {
      setShowReview(true);
    }
  }, [session.status, savedMemoryId]);

  useEffect(() => {
    if (savedMemoryId) {
      setShowReview(false);
    }
  }, [savedMemoryId]);

  useEffect(() => {
    return () => {
      if (flashTimerRef.current !== null) {
        window.clearTimeout(flashTimerRef.current);
        flashTimerRef.current = null;
      }
    };
  }, []);

  const handleEnableCamera = useCallback(() => {
    void requestCamera();
  }, [requestCamera]);

  const handleSwitchCamera = useCallback(() => {
    if (isCountingDown) cancelCountdown();
    void switchCamera();
  }, [isCountingDown, cancelCountdown, switchCamera]);

  const handleSelectDevice = useCallback(
    (deviceId: string) => {
      if (isCountingDown) cancelCountdown();
      void selectDevice(deviceId);
    },
    [isCountingDown, cancelCountdown, selectDevice],
  );

  const handleStopCamera = useCallback(() => {
    cancelCountdown();
    stopCamera();
    setShowReview(false);
    setRetakeIndex(null);
  }, [cancelCountdown, stopCamera]);

  const handleToggleMirror = useCallback(() => {
    setMirrorPreview(!mirrorPreview);
  }, [mirrorPreview, setMirrorPreview]);

  const handleCountdownChange = useCallback(
    (seconds: CountdownOption) => {
      setCountdownSeconds(seconds);
    },
    [setCountdownSeconds],
  );

  const handleCancelCountdown = useCallback(() => {
    cancelCountdown();
    setSessionStatus("cancelled");
  }, [cancelCountdown, setSessionStatus]);

  const handleLayoutSelect = useCallback(
    (layout: PhotoboothLayoutId) => {
      const changed = changeLayout(layout);
      if (changed) {
        setRetakeIndex(null);
        setShowReview(false);
        userBackedRef.current = false;
      }
    },
    [changeLayout],
  );

  const handleCapture = useCallback(async () => {
    if (status !== "ready" || isCapturing || isCountingDown || isSaving) return;

    const current = usePhotoboothStore.getState().session;
    const targetIndex = retakeIndex ?? current.capturedPhotos.findIndex((photo) => photo === null);
    if (targetIndex === -1) {
      setShowReview(true);
      return;
    }
    if (!videoElement) return;

    userBackedRef.current = false;
    setSessionStatus("countdown");
    const completed = await startCountdown(countdownSeconds);
    if (!completed) {
      setSessionStatus("cancelled");
      return;
    }

    setFlash(true);
    if (flashTimerRef.current !== null) {
      window.clearTimeout(flashTimerRef.current);
    }
    flashTimerRef.current = window.setTimeout(() => {
      setFlash(false);
      flashTimerRef.current = null;
    }, 180);

    const photo = await captureSlot({
      video: videoElement,
      slotIndex: targetIndex,
      mirror: effectiveMirror,
    });

    if (flashTimerRef.current !== null) {
      window.clearTimeout(flashTimerRef.current);
      flashTimerRef.current = null;
    }
    setFlash(false);

    if (photo) {
      setRetakeIndex(null);
      const updated = usePhotoboothStore.getState().session;
      if (updated.capturedPhotos.every((item) => item !== null)) {
        setShowReview(true);
      }
    }
  }, [
    status,
    isCapturing,
    isCountingDown,
    isSaving,
    retakeIndex,
    videoElement,
    setSessionStatus,
    startCountdown,
    countdownSeconds,
    captureSlot,
    effectiveMirror,
  ]);

  const handleRetake = useCallback((index: number) => {
    setRetakeIndex(index);
    setReviewIndex(index);
    setShowReview(false);
    userBackedRef.current = true;
  }, []);

  const handleRemoveRequest = useCallback((index: number) => {
    setConfirmState({ type: "remove", index });
  }, []);

  const handleRestartRequest = useCallback(() => {
    setConfirmState({ type: "restart" });
  }, []);

  const handleConfirm = useCallback(() => {
    if (!confirmState) return;
    if (confirmState.type === "restart") {
      restartSession();
      setRetakeIndex(null);
      setShowReview(false);
      setReviewIndex(0);
      userBackedRef.current = false;
    } else {
      removeSlot(confirmState.index);
      setRetakeIndex(null);
      setShowReview(false);
      userBackedRef.current = true;
    }
    setConfirmState(null);
  }, [confirmState, restartSession, removeSlot]);

  const handleCompose = useCallback(async () => {
    await composeStrip();
  }, [composeStrip]);

  const handleSave = useCallback(async () => {
    await confirmAndSaveLocally(t("photobooth:review.memoryDefaultTitle"));
  }, [confirmAndSaveLocally, t]);

  const handleBackToCamera = useCallback(() => {
    setShowReview(false);
    userBackedRef.current = true;
  }, []);

  const handleStartNew = useCallback(() => {
    cancelCountdown();
    restartSession();
    setRetakeIndex(null);
    setShowReview(false);
    setReviewIndex(0);
    userBackedRef.current = false;
  }, [cancelCountdown, restartSession]);

  const handleOpenMemories = useCallback(() => {
    navigate("/memories");
  }, [navigate]);

  const handleBackHome = useCallback(() => {
    navigate("/");
  }, [navigate]);

  const handleUploadFallback = useCallback(() => {
    navigate("/studio");
  }, [navigate]);

  const confirmTitle =
    confirmState?.type === "remove"
      ? t("photobooth:confirm.removeTitle")
      : t("photobooth:confirm.restartTitle");
  const confirmDescription =
    confirmState?.type === "remove"
      ? t("photobooth:confirm.removeDescription")
      : t("photobooth:confirm.restartDescription");
  const confirmLabel =
    confirmState?.type === "remove"
      ? t("photobooth:confirm.removeConfirm")
      : t("photobooth:confirm.restartConfirm");

  return (
    <Container className="overflow-x-clip py-6 md:py-10">
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div className="space-y-2">
          <Typography variant="micro" as="p" className="text-burgundy-600">
            {t("photobooth:eyebrow")}
          </Typography>
          <Typography variant="h1" as="h1">
            {t("photobooth:title")}
          </Typography>
          <Typography variant="body" className="max-w-2xl text-brown-600">
            {t("photobooth:subtitle")}
          </Typography>
        </div>
        <CameraStatus status={status} />
      </div>

      {showComplete && savedMemoryId ? (
        <SessionCompleteView
          composedStripBlob={composedStripBlob}
          memoryId={savedMemoryId}
          onStartNew={handleStartNew}
          onOpenMemories={handleOpenMemories}
          onExport={() =>
            navigate(
              `/export?kind=composition&id=${encodeURIComponent(savedMemoryId)}&from=${encodeURIComponent("/photobooth")}`,
            )
          }
          onBackHome={handleBackHome}
          storageMode={storageStatus.mode}
        />
      ) : showReviewView ? (
        <PhotoReview
          photos={session.capturedPhotos}
          selectedIndex={safeReviewIndex}
          onSelectIndex={setReviewIndex}
          onRetake={handleRetake}
          onRemove={handleRemoveRequest}
          onRestart={handleRestartRequest}
          onBackToCamera={handleBackToCamera}
          onCompose={handleCompose}
          onSave={handleSave}
          composedStripBlob={composedStripBlob}
          isComposing={isComposing}
          isSaving={isSaving}
          errorKey={sessionErrorKey}
          onDismissError={clearError}
          storageMode={storageStatus.mode}
        />
      ) : showPermissionScreen ? (
        <CameraPermissionScreen
          onEnable={handleEnableCamera}
          isRequesting={status === "requesting"}
          isSupported={isSupported}
          error={cameraError}
          onRetry={handleEnableCamera}
          onUploadFallback={handleUploadFallback}
        />
      ) : (
        <div className="grid gap-6 xl:grid-cols-[280px_minmax(0,1fr)_300px]">
          <div className="order-2 space-y-6 xl:order-1">
            <Card className="space-y-4 bg-cream-50">
              <LayoutSelector
                selected={session.selectedLayout}
                onSelect={handleLayoutSelect}
                disabled={hasPhotos || isCapturing || isCountingDown || isSaving}
                disabledReason={t("photobooth:layouts.locked")}
              />
            </Card>
            <Card className="space-y-4 bg-cream-50">
              <CameraControls
                status={status}
                devices={devices}
                activeDeviceId={activeDeviceId}
                activeFacing={activeFacing}
                mirrorPreview={mirrorPreview}
                countdownSeconds={countdownSeconds}
                isCapturing={isCapturing}
                isCountingDown={isCountingDown}
                canCapture={canCapture}
                captureLabel={captureLabel}
                hasPhotos={hasPhotos}
                onStopCamera={handleStopCamera}
                onSwitchCamera={handleSwitchCamera}
                onSelectDevice={handleSelectDevice}
                onToggleMirror={handleToggleMirror}
                onCountdownChange={handleCountdownChange}
                onCapture={() => void handleCapture()}
                onCancelCountdown={handleCancelCountdown}
                onRestart={handleRestartRequest}
                hideCaptureAction
              />
            </Card>
          </div>

          <div className="order-1 min-w-0 space-y-4 xl:order-2">
            <CameraPreview
              videoRef={videoRef}
              status={status}
              mirror={effectiveMirror}
              secondsLeft={secondsLeft}
              flash={flash}
              reducedMotion={prefersReducedMotion}
              error={error}
              onRetry={handleEnableCamera}
              onUploadFallback={handleUploadFallback}
              onSwitchCamera={handleSwitchCamera}
              onCancelCountdown={handleCancelCountdown}
            />
            <ShutterButton
              label={captureLabel}
              cancelLabel={t("photobooth:controls.cancelCountdown")}
              disabled={!canCapture}
              isCountingDown={isCountingDown}
              isCapturing={isCapturing}
              onCapture={() => void handleCapture()}
              onCancel={handleCancelCountdown}
            />
            {sessionErrorKey && (
              <div
                role="alert"
                className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-semantic-error/30 bg-semantic-error-bg px-4 py-3 text-sm text-brown-900"
              >
                <span>{t(sessionErrorKey)}</span>
                <Button variant="tertiary" onClick={clearError}>
                  {t("photobooth:review.dismissError")}
                </Button>
              </div>
            )}
          </div>

          <div className="order-3 space-y-6">
            <Card className="space-y-4 bg-cream-50">
              <h2 className="font-display text-lg font-semibold text-brown-900">
                {t("photobooth:progress.title")}
              </h2>
              <CaptureProgress
                photos={session.capturedPhotos}
                currentIndex={session.currentCaptureIndex}
                onRetake={handleRetake}
                onRemove={handleRemoveRequest}
                disabled={isCapturing || isCountingDown || isSaving}
              />
            </Card>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={confirmState !== null}
        title={confirmTitle}
        description={confirmDescription}
        confirmLabel={confirmLabel}
        cancelLabel={t("photobooth:confirm.cancel")}
        onConfirm={handleConfirm}
        onCancel={() => setConfirmState(null)}
        isDestructive={confirmState?.type === "remove"}
      />
    </Container>
  );
}
