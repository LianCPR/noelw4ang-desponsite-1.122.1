import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui";
import { useObjectUrl } from "@/hooks/useObjectUrl";
import type { CapturedPhoto } from "../domain/photobooth.types";

export interface CaptureProgressProps {
  photos: (CapturedPhoto | null)[];
  currentIndex: number;
  onRetake: (index: number) => void;
  onRemove: (index: number) => void;
  disabled?: boolean;
}

function ProgressSlot({
  photo,
  index,
  isCurrent,
  onRetake,
  onRemove,
  disabled,
}: {
  photo: CapturedPhoto | null;
  index: number;
  isCurrent: boolean;
  onRetake: (index: number) => void;
  onRemove: (index: number) => void;
  disabled: boolean;
}) {
  const { t } = useTranslation("photobooth");
  const thumbnailUrl = useObjectUrl(photo?.thumbnail);

  return (
    <div
      role="listitem"
      className={`rounded-md border p-2 ${
        isCurrent ? "border-gold-400 bg-gold-100/50" : "border-brown-300 bg-cream-50"
      }`}
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-sm bg-cream-200">
        {photo && thumbnailUrl ? (
          <img
            src={thumbnailUrl}
            alt={t("progress.slotLabel", { index: index + 1 })}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center px-2 text-center text-xs text-brown-600">
            {t("progress.emptySlot")}
          </div>
        )}
        <span className="absolute left-1.5 top-1.5 rounded-pill bg-stage/80 px-2 py-0.5 font-mono text-[10px] text-cream-50">
          {index + 1}
        </span>
      </div>
      {photo && (
        <div className="mt-2 grid grid-cols-2 gap-1.5">
          <Button
            variant="tertiary"
            className="min-h-[44px] px-2 text-xs"
            disabled={disabled}
            onClick={() => onRetake(index)}
          >
            {t("progress.retake")}
          </Button>
          <Button
            variant="tertiary"
            className="min-h-[44px] px-2 text-xs"
            disabled={disabled}
            onClick={() => onRemove(index)}
          >
            {t("progress.remove")}
          </Button>
        </div>
      )}
    </div>
  );
}

export function CaptureProgress({
  photos,
  currentIndex,
  onRetake,
  onRemove,
  disabled = false,
}: CaptureProgressProps) {
  const { t } = useTranslation("photobooth");

  return (
    <div
      role="list"
      aria-label={t("a11y.captureProgress")}
      className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-1"
    >
      {photos.map((photo, index) => (
        <ProgressSlot
          key={index}
          photo={photo}
          index={index}
          isCurrent={index === currentIndex}
          onRetake={onRetake}
          onRemove={onRemove}
          disabled={disabled}
        />
      ))}
    </div>
  );
}
