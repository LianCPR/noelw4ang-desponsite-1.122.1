import { Camera, ShieldCheck, Upload } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button, Card, Typography } from "@/components/ui";
import type { CameraErrorInfo } from "../domain/camera.types";
import { getCameraErrorInfo } from "../utils/cameraErrors";
import { PhotoboothErrorState } from "./PhotoboothErrorState";

export interface CameraPermissionScreenProps {
  onEnable: () => void;
  isRequesting: boolean;
  isSupported: boolean;
  error: CameraErrorInfo | null;
  onRetry: () => void;
  onUploadFallback: () => void;
}

export function CameraPermissionScreen({
  onEnable,
  isRequesting,
  isSupported,
  error,
  onRetry,
  onUploadFallback,
}: CameraPermissionScreenProps) {
  const { t } = useTranslation(["photobooth", "errors", "common"]);
  const activeError = error ?? (!isSupported ? getCameraErrorInfo("UNSUPPORTED") : null);

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Card className="space-y-5 border-gold-400/40 bg-cream-50 p-6 md:p-8">
        <div className="flex items-start gap-4">
          <div
            aria-hidden="true"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gold-100 text-burgundy-600"
          >
            <Camera className="h-6 w-6" />
          </div>
          <div className="space-y-2">
            <Typography variant="h2" as="h2">
              {t("photobooth:permission.title")}
            </Typography>
            <Typography variant="body" className="text-brown-600">
              {t("photobooth:permission.description")}
            </Typography>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-md border border-forest-700/20 bg-semantic-success-bg p-4">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-forest-700" aria-hidden="true" />
          <p className="text-sm leading-relaxed text-brown-900">{t("common:privacy.localBadge")}</p>
        </div>

        {activeError ? (
          <PhotoboothErrorState
            error={activeError}
            onRetry={onRetry}
            onUploadFallback={onUploadFallback}
          />
        ) : (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button
              size="lg"
              isLoading={isRequesting}
              leftIcon={<Camera className="h-5 w-5" />}
              onClick={onEnable}
              disabled={isRequesting}
            >
              {isRequesting
                ? t("photobooth:permission.requesting")
                : t("photobooth:permission.enableCamera")}
            </Button>
            <Button
              variant="tertiary"
              size="lg"
              leftIcon={<Upload className="h-5 w-5" />}
              onClick={onUploadFallback}
            >
              {t("photobooth:permission.uploadFallback")}
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}
