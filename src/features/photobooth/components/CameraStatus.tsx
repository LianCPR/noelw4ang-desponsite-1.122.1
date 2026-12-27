import { useTranslation } from "react-i18next";
import type { CameraStatus as CameraStatusValue } from "../domain/camera.types";

export function CameraStatus({
  status,
  className = "",
}: {
  status: CameraStatusValue;
  className?: string;
}) {
  const { t } = useTranslation("photobooth");

  const tone =
    status === "ready"
      ? "bg-semantic-success"
      : status === "error" || status === "unsupported"
        ? "bg-semantic-error"
        : status === "capturing"
          ? "bg-gold-400"
          : status === "requesting" || status === "initializing"
            ? "bg-semantic-warning"
            : "bg-brown-300";

  return (
    <div
      role="status"
      className={`inline-flex items-center gap-2 rounded-pill border border-brown-300 bg-cream-50 px-3 py-1.5 text-xs font-semibold text-brown-900 ${className}`}
    >
      <span aria-hidden="true" className={`h-2 w-2 rounded-full ${tone}`} />
      <span>{t(`status.${status}`)}</span>
    </div>
  );
}
