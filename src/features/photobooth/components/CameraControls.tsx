import { Camera, RefreshCw, RotateCcw, Square } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui";
import type { CameraDeviceInfo, CameraFacing, CameraStatus } from "../domain/camera.types";
import type { CountdownOption } from "../domain/photobooth.types";

const COUNTDOWN_OPTIONS: readonly CountdownOption[] = [0, 3, 5, 10];

export interface CameraControlsProps {
  status: CameraStatus;
  devices: CameraDeviceInfo[];
  activeDeviceId: string | null;
  activeFacing: CameraFacing;
  mirrorPreview: boolean;
  countdownSeconds: CountdownOption;
  isCapturing: boolean;
  isCountingDown: boolean;
  canCapture: boolean;
  captureLabel: string;
  hasPhotos: boolean;
  onStopCamera: () => void;
  onSwitchCamera: () => void;
  onSelectDevice: (deviceId: string) => void;
  onToggleMirror: () => void;
  onCountdownChange: (seconds: CountdownOption) => void;
  onCapture: () => void;
  onCancelCountdown: () => void;
  onRestart: () => void;
  /** When the page renders a dedicated shutter button, hide the duplicate capture/cancel buttons. */
  hideCaptureAction?: boolean;
}

export function CameraControls({
  status,
  devices,
  activeDeviceId,
  activeFacing,
  mirrorPreview,
  countdownSeconds,
  isCapturing,
  isCountingDown,
  canCapture,
  captureLabel,
  hasPhotos,
  onStopCamera,
  onSwitchCamera,
  onSelectDevice,
  onToggleMirror,
  onCountdownChange,
  onCapture,
  onCancelCountdown,
  onRestart,
  hideCaptureAction = false,
}: CameraControlsProps) {
  const { t } = useTranslation("photobooth");
  const isBusy = isCapturing || isCountingDown;
  const cameraActive = status === "ready" || status === "capturing";

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <h2 className="font-display text-lg font-semibold text-brown-900">
          {t("controls.cameraSelectLabel")}
        </h2>
        {devices.length > 1 ? (
          <select
            aria-label={t("a11y.cameraSelector")}
            value={activeDeviceId ?? ""}
            disabled={isBusy}
            onChange={(event) => onSelectDevice(event.target.value)}
            className="min-h-[44px] w-full rounded-md border border-brown-300 bg-cream-50 px-3 text-sm text-brown-900 focus-visible:outline-none disabled:opacity-45"
          >
            {devices.map((device, index) => (
              <option key={device.deviceId || index} value={device.deviceId}>
                {device.label || t("controls.cameraOption", { index: index + 1 })}
              </option>
            ))}
          </select>
        ) : (
          <p className="text-sm text-brown-600">{t("controls.singleCamera")}</p>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <Button
          variant="tertiary"
          leftIcon={<RefreshCw className="h-4 w-4" />}
          disabled={!cameraActive || isBusy}
          onClick={onSwitchCamera}
        >
          {t("controls.switchCamera")}
        </Button>
        <Button
          variant="tertiary"
          aria-pressed={mirrorPreview}
          disabled={!cameraActive || isBusy || activeFacing === "environment"}
          title={activeFacing === "environment" ? t("controls.mirrorFrontOnly") : undefined}
          onClick={onToggleMirror}
        >
          {mirrorPreview ? t("controls.mirrorOn") : t("controls.mirrorOff")}
        </Button>
        <Button
          variant="tertiary"
          leftIcon={<Square className="h-4 w-4" />}
          disabled={!cameraActive || isBusy}
          onClick={onStopCamera}
        >
          {t("controls.stopCamera")}
        </Button>
      </div>

      <div className="space-y-2">
        <h2 className="font-display text-lg font-semibold text-brown-900">
          {t("controls.timerLabel")}
        </h2>
        <div role="group" aria-label={t("a11y.timerSelector")} className="grid grid-cols-4 gap-2">
          {COUNTDOWN_OPTIONS.map((seconds) => {
            const isSelected = countdownSeconds === seconds;
            return (
              <button
                key={seconds}
                type="button"
                aria-pressed={isSelected}
                disabled={isBusy}
                onClick={() => onCountdownChange(seconds)}
                className={`min-h-[44px] rounded-md border px-2 text-sm font-semibold transition-colors focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-45 ${
                  isSelected
                    ? "border-burgundy-600 bg-gold-100 text-burgundy-600"
                    : "border-brown-300 bg-cream-50 text-brown-900 hover:bg-cream-200"
                }`}
              >
                {seconds === 0
                  ? t("controls.timerOff")
                  : t("controls.timerSeconds", { count: seconds })}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2">
        {!hideCaptureAction && (
          <>
            <Button
              size="lg"
              className="min-h-[56px] w-full"
              leftIcon={<Camera className="h-5 w-5" />}
              disabled={!canCapture || isBusy}
              onClick={onCapture}
            >
              {captureLabel}
            </Button>
            {isCountingDown && (
              <Button variant="tertiary" className="w-full" onClick={onCancelCountdown}>
                {t("controls.cancelCountdown")}
              </Button>
            )}
          </>
        )}
        {hasPhotos && (
          <Button
            variant="tertiary"
            className="w-full"
            leftIcon={<RotateCcw className="h-4 w-4" />}
            disabled={isBusy}
            onClick={onRestart}
          >
            {t("controls.restartSession")}
          </Button>
        )}
      </div>
    </div>
  );
}
