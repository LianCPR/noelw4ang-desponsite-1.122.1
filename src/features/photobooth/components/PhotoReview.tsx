import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  RefreshCw,
  RotateCcw,
  Save,
  Trash2,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button, Card, IconButton, Typography } from "@/components/ui";
import { useObjectUrl } from "@/hooks/useObjectUrl";
import type { CapturedPhoto } from "../domain/photobooth.types";
import { PhotoStripPreview } from "./PhotoStripPreview";

export interface PhotoReviewProps {
  photos: (CapturedPhoto | null)[];
  selectedIndex: number;
  onSelectIndex: (index: number) => void;
  onRetake: (index: number) => void;
  onRemove: (index: number) => void;
  onRestart: () => void;
  onBackToCamera: () => void;
  onCompose: () => void;
  onSave: () => void;
  composedStripBlob: Blob | null;
  isComposing: boolean;
  isSaving: boolean;
  errorKey: string | null;
  onDismissError: () => void;
  storageMode: "indexeddb" | "memory-fallback";
}

function ReviewThumbnail({
  photo,
  index,
  selected,
  onSelect,
}: {
  photo: CapturedPhoto | null;
  index: number;
  selected: boolean;
  onSelect: (index: number) => void;
}) {
  const { t } = useTranslation("photobooth");
  const thumbnailUrl = useObjectUrl(photo?.thumbnail);

  return (
    <button
      type="button"
      aria-label={t("a11y.reviewPhoto", { index: index + 1 })}
      aria-current={selected ? "true" : undefined}
      onClick={() => onSelect(index)}
      className={`relative aspect-[4/3] overflow-hidden rounded-sm border-2 bg-cream-200 transition-colors focus-visible:outline-none ${
        selected ? "border-burgundy-600" : "border-transparent hover:border-gold-400"
      }`}
    >
      {photo && thumbnailUrl ? (
        <img
          src={thumbnailUrl}
          alt={t("review.photoAlt", { index: index + 1 })}
          className="h-full w-full object-cover"
        />
      ) : (
        <span className="flex h-full items-center justify-center text-xs text-brown-600">
          {t("progress.emptySlot")}
        </span>
      )}
      <span className="absolute left-1 top-1 rounded-pill bg-stage/80 px-1.5 py-0.5 font-mono text-[10px] text-cream-50">
        {index + 1}
      </span>
    </button>
  );
}

export function PhotoReview({
  photos,
  selectedIndex,
  onSelectIndex,
  onRetake,
  onRemove,
  onRestart,
  onBackToCamera,
  onCompose,
  onSave,
  composedStripBlob,
  isComposing,
  isSaving,
  errorKey,
  onDismissError,
  storageMode,
}: PhotoReviewProps) {
  const { t } = useTranslation(["photobooth", "errors", "common"]);
  const safeIndex = Math.min(Math.max(selectedIndex, 0), Math.max(photos.length - 1, 0));
  const selectedPhoto = photos[safeIndex] ?? null;
  const selectedUrl = useObjectUrl(selectedPhoto?.blob);
  const allFilled = photos.every((photo) => photo !== null);
  const hasPrevious = safeIndex > 0;
  const hasNext = safeIndex < photos.length - 1;

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Typography variant="h2" as="h2">
          {t("photobooth:review.title")}
        </Typography>
        <Typography variant="body" className="max-w-2xl text-brown-600">
          {t("photobooth:review.subtitle")}
        </Typography>
      </div>

      {errorKey && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-semantic-error/30 bg-semantic-error-bg px-4 py-3 text-sm text-brown-900"
        >
          <span>{t(errorKey)}</span>
          <Button variant="tertiary" onClick={onDismissError}>
            {t("photobooth:review.dismissError")}
          </Button>
        </div>
      )}

      {storageMode === "memory-fallback" && (
        <div
          role="status"
          className="rounded-md border border-semantic-warning/30 bg-semantic-warning-bg px-4 py-3 text-sm text-brown-900"
        >
          {t("photobooth:review.memoryOnlyWarning")}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Card className="space-y-4 bg-cream-50">
          <div className="flex items-center justify-between gap-3">
            <IconButton
              label={t("photobooth:review.previous")}
              variant="surface"
              disabled={!hasPrevious}
              onClick={() => onSelectIndex(safeIndex - 1)}
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </IconButton>
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-brown-600">
              {t("photobooth:review.photoOf", {
                current: safeIndex + 1,
                total: photos.length,
              })}
            </p>
            <IconButton
              label={t("photobooth:review.next")}
              variant="surface"
              disabled={!hasNext}
              onClick={() => onSelectIndex(safeIndex + 1)}
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </IconButton>
          </div>

          <div className="flex min-h-[260px] items-center justify-center overflow-hidden rounded-md bg-cream-200 p-3">
            {selectedPhoto && selectedUrl ? (
              <img
                src={selectedUrl}
                alt={t("photobooth:review.photoAlt", { index: safeIndex + 1 })}
                className="max-h-[55vh] w-auto max-w-full rounded-sm object-contain shadow-noel-md"
              />
            ) : (
              <div className="flex flex-col items-center gap-2 text-brown-600">
                <ImageIcon className="h-8 w-8" aria-hidden="true" />
                <span className="text-sm">{t("photobooth:progress.emptySlot")}</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6">
            {photos.map((photo, index) => (
              <ReviewThumbnail
                key={index}
                photo={photo}
                index={index}
                selected={index === safeIndex}
                onSelect={onSelectIndex}
              />
            ))}
          </div>
        </Card>

        <div className="space-y-4">
          <Card className="space-y-3 bg-cream-50">
            <Button
              variant="secondary"
              className="w-full"
              leftIcon={<RefreshCw className="h-4 w-4" />}
              disabled={isComposing || isSaving}
              onClick={onCompose}
            >
              {isComposing ? t("photobooth:review.composing") : t("photobooth:review.composeStrip")}
            </Button>
            <Button
              className="w-full"
              leftIcon={<Save className="h-4 w-4" />}
              isLoading={isSaving}
              disabled={!allFilled || isComposing || isSaving}
              onClick={onSave}
            >
              {isSaving ? t("photobooth:review.saving") : t("photobooth:review.saveLocally")}
            </Button>
            <p className="text-xs leading-relaxed text-brown-600">
              {t("photobooth:review.saveHint")}
            </p>
          </Card>

          <Card className="space-y-2 bg-cream-50">
            <Button
              variant="tertiary"
              className="w-full"
              leftIcon={<RotateCcw className="h-4 w-4" />}
              disabled={isComposing || isSaving}
              onClick={() => onRetake(safeIndex)}
            >
              {t("photobooth:review.retakePhoto")}
            </Button>
            <Button
              variant="tertiary"
              className="w-full"
              leftIcon={<Trash2 className="h-4 w-4" />}
              disabled={isComposing || isSaving}
              onClick={() => onRemove(safeIndex)}
            >
              {t("photobooth:review.removePhoto")}
            </Button>
            <Button
              variant="tertiary"
              className="w-full"
              leftIcon={<ArrowLeft className="h-4 w-4" />}
              disabled={isComposing || isSaving}
              onClick={onBackToCamera}
            >
              {t("photobooth:review.backToCamera")}
            </Button>
            <Button
              variant="tertiary"
              className="w-full"
              leftIcon={<RotateCcw className="h-4 w-4" />}
              disabled={isComposing || isSaving}
              onClick={onRestart}
            >
              {t("photobooth:review.restart")}
            </Button>
          </Card>

          <Card className="space-y-3 bg-cream-50">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-forest-700" aria-hidden="true" />
              <h3 className="font-display text-lg font-semibold text-brown-900">
                {t("photobooth:review.stripPreview")}
              </h3>
            </div>
            <PhotoStripPreview
              blob={composedStripBlob}
              alt={t("photobooth:review.stripAlt")}
              placeholder={t("photobooth:review.stripPlaceholder")}
            />
          </Card>
        </div>
      </div>
    </div>
  );
}
