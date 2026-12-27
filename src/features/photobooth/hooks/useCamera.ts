import { useCallback, useEffect, useRef, useState } from "react";
import {
  cameraService,
  type CameraSnapshot,
  type CameraStartOptions,
} from "../services/CameraService";

const VIDEO_READY_TIMEOUT_MS = 8000;

export function useCamera() {
  const [snapshot, setSnapshot] = useState<CameraSnapshot>(() => cameraService.getSnapshot());
  const [videoElement, setVideoElement] = useState<HTMLVideoElement | null>(null);
  const cleanupVideoRef = useRef<(() => void) | null>(null);

  const videoRef = useCallback((element: HTMLVideoElement | null) => {
    setVideoElement(element);
  }, []);

  useEffect(() => {
    const unsubscribe = cameraService.subscribe(setSnapshot);

    const handlePageHide = () => {
      cameraService.stopAll();
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        cameraService.stopAll();
      }
    };

    window.addEventListener("pagehide", handlePageHide);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      unsubscribe();
      window.removeEventListener("pagehide", handlePageHide);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      cameraService.stopAll();
    };
  }, []);

  useEffect(() => {
    cleanupVideoRef.current?.();
    cleanupVideoRef.current = null;

    const video = videoElement;
    const stream = snapshot.stream;
    if (!video || !stream) {
      if (video) {
        video.pause();
        if (video.srcObject === stream) {
          video.srcObject = null;
        }
      }
      return;
    }

    let cancelled = false;
    let timeoutId: number | null = null;

    const clearReadyTimeout = () => {
      if (timeoutId !== null) {
        window.clearTimeout(timeoutId);
        timeoutId = null;
      }
    };

    const markReadyIfUsable = () => {
      if (cancelled) return;
      if (video.videoWidth > 0 && video.videoHeight > 0 && video.readyState >= 2) {
        clearReadyTimeout();
        cameraService.markReady();
      }
    };

    const handleReady = () => {
      markReadyIfUsable();
    };

    const cleanup = () => {
      cancelled = true;
      clearReadyTimeout();
      video.removeEventListener("loadedmetadata", handleReady);
      video.removeEventListener("canplay", handleReady);
      video.pause();
      if (video.srcObject === stream) {
        video.srcObject = null;
      }
    };

    video.muted = true;
    video.playsInline = true;
    video.autoplay = true;
    video.srcObject = stream;
    video.addEventListener("loadedmetadata", handleReady);
    video.addEventListener("canplay", handleReady);

    timeoutId = window.setTimeout(() => {
      if (
        !cancelled &&
        (video.videoWidth === 0 || video.videoHeight === 0 || video.readyState < 2)
      ) {
        cameraService.reportPlaybackError();
      }
    }, VIDEO_READY_TIMEOUT_MS);

    const playResult = video.play();
    if (playResult && typeof playResult.catch === "function") {
      void playResult.catch(() => {
        if (!cancelled) {
          cameraService.reportPlaybackError();
        }
      });
    }

    markReadyIfUsable();
    cleanupVideoRef.current = cleanup;
    return cleanup;
  }, [snapshot.stream, videoElement]);

  const requestCamera = useCallback(async (options?: CameraStartOptions) => {
    return cameraService.startCamera(options);
  }, []);

  const switchCamera = useCallback(async () => {
    return cameraService.switchCamera();
  }, []);

  const selectDevice = useCallback(async (deviceId: string) => {
    return cameraService.startCamera({ deviceId });
  }, []);

  const stopCamera = useCallback(() => {
    cameraService.stopAll();
  }, []);

  const reportPlaybackError = useCallback(() => {
    cameraService.reportPlaybackError();
  }, []);

  return {
    ...snapshot,
    videoRef,
    videoElement,
    isSupported: cameraService.isSupported(),
    requestCamera,
    switchCamera,
    selectDevice,
    stopCamera,
    reportPlaybackError,
  };
}
