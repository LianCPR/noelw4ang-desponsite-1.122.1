import { Loader2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { CameraErrorInfo, CameraStatus } from "../domain/camera.types";
import { CountdownOverlay } from "./CountdownOverlay";
import { PhotoboothErrorState } from "./PhotoboothErrorState";

export interface CameraPreviewProps {
  videoRef: (element: HTMLVideoElement | null) => void;
  status: CameraStatus;
  mirror: boolean;
  secondsLeft: number | null;
  flash: boolean;
  reducedMotion: boolean;
  error: CameraErrorInfo | null;
  onRetry: () => void;
  onUploadFallback: () => void;
  onSwitchCamera?: () => void;
  onCancelCountdown: () => void;
}

export function CameraPreview({
  videoRef,
  status,
  mirror,
  secondsLeft,
  flash,
  reducedMotion,
  error,
  onRetry,
  onUploadFallback,
  onSwitchCamera,
  onCancelCountdown,
}: CameraPreviewProps) {
  const { t } = useTranslation(["photobooth", "errors"]);

  const isLoading = status === "requesting" || status === "initializing";

  return (
    <div className="rounded-xl border border-gold-400/40 bg-cream-50 p-2.5 shadow-noel-lg sm:p-3.5">
      <div
        data-testid="camera-preview"
        className={`relative aspect-[4/3] w-full overflow-hidden rounded-md border bg-stage ${
          flash && reducedMotion ? "border-4 border-cream-50" : "border-brown-900/40"
        }`}
      >
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          aria-label={t("photobooth:a11y.videoPreview")}
          className={`h-full w-full object-cover transition-opacity ${
            mirror ? "-scale-x-100" : ""
          } ${status === "ready" || status === "capturing" ? "opacity-100" : "opacity-60"}`}
        />

        {/* Decorative vintage viewfinder layers (do not affect the captured image). */}
        <div
          aria-hidden="true"
          className="noel-viewfinder-vignette pointer-events-none absolute inset-0 z-[5]"
        />
        <div
          aria-hidden="true"
          className="noel-viewfinder-grain pointer-events-none absolute inset-0 z-[5]"
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-3 z-[6]">
          <span className="noel-viewfinder-corner left-0 top-0 rounded-tl-sm border-l-2 border-t-2" />
          <span className="noel-viewfinder-corner right-0 top-0 rounded-tr-sm border-r-2 border-t-2" />
          <span className="noel-viewfinder-corner bottom-0 left-0 rounded-bl-sm border-b-2 border-l-2" />
          <span className="noel-viewfinder-corner bottom-0 right-0 rounded-br-sm border-b-2 border-r-2" />
        </div>

        {isLoading && (
          <div
            role="status"
            className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-stage/70 text-cream-50"
          >
            <Loader2 className="h-8 w-8 animate-spin text-gold-400" aria-hidden="true" />
            <span className="text-sm font-medium">{t(`photobooth:status.${status}`)}</span>
          </div>
        )}

        {error && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-stage/85 p-4">
            <div className="w-full max-w-md">
              <PhotoboothErrorState
                error={error}
                onRetry={onRetry}
                onUploadFallback={onUploadFallback}
                onSwitchCamera={onSwitchCamera}
                compact
              />
            </div>
          </div>
        )}

        {secondsLeft !== null && (
          <CountdownOverlay
            secondsLeft={secondsLeft}
            onCancel={onCancelCountdown}
            reducedMotion={reducedMotion}
          />
        )}

        {flash && !reducedMotion && (
          <div
            aria-hidden="true"
            data-testid="capture-flash"
            className="pointer-events-none absolute inset-0 z-20 bg-cream-50/75"
          />
        )}
      </div>
    </div>
  );
}
