import { AlertTriangle, RefreshCw, Upload } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui";
import type { CameraErrorInfo } from "../domain/camera.types";

export interface PhotoboothErrorStateProps {
  error: CameraErrorInfo;
  onRetry?: () => void;
  onUploadFallback?: () => void;
  onSwitchCamera?: () => void;
  compact?: boolean;
}

export function PhotoboothErrorState({
  error,
  onRetry,
  onUploadFallback,
  onSwitchCamera,
  compact = false,
}: PhotoboothErrorStateProps) {
  const { t } = useTranslation(["photobooth", "errors", "common"]);

  return (
    <div
      role="alert"
      className={`flex flex-col items-center gap-3 rounded-lg border border-semantic-error/30 bg-cream-50 text-center ${
        compact ? "p-4" : "p-6"
      }`}
    >
      <div
        aria-hidden="true"
        className="flex h-10 w-10 items-center justify-center rounded-full bg-semantic-error-bg text-semantic-error"
      >
        <AlertTriangle className="h-5 w-5" />
      </div>
      <div className="space-y-1">
        <p className="font-display text-lg font-semibold text-brown-900">
          {t("errors:camera.title")}
        </p>
        <p className="text-sm leading-relaxed text-brown-600">{t(error.messageKey)}</p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        {onRetry && (
          <Button variant="primary" leftIcon={<RefreshCw className="h-4 w-4" />} onClick={onRetry}>
            {t("common:actions.retry")}
          </Button>
        )}
        {error.recoveryAction === "switch_camera" && onSwitchCamera && (
          <Button variant="secondary" onClick={onSwitchCamera}>
            {t("photobooth:controls.switchCamera")}
          </Button>
        )}
        {onUploadFallback && (
          <Button
            variant="tertiary"
            leftIcon={<Upload className="h-4 w-4" />}
            onClick={onUploadFallback}
          >
            {t("photobooth:permission.uploadFallback")}
          </Button>
        )}
      </div>
    </div>
  );
}
