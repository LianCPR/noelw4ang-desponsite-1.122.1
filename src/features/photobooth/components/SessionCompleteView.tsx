import { CheckCircle2, Download, Home, Images, RotateCcw } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button, Card, Typography } from "@/components/ui";
import { PhotoStripPreview } from "./PhotoStripPreview";

export interface SessionCompleteViewProps {
  composedStripBlob: Blob | null;
  memoryId: string;
  onStartNew: () => void;
  onOpenMemories: () => void;
  /** Opens the Export Center for this strip. The button is hidden when not provided. */
  onExport?: () => void;
  onBackHome: () => void;
  storageMode: "indexeddb" | "memory-fallback";
}

export function SessionCompleteView({
  composedStripBlob,
  memoryId,
  onStartNew,
  onOpenMemories,
  onExport,
  onBackHome,
  storageMode,
}: SessionCompleteViewProps) {
  const { t } = useTranslation("photobooth");

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Card className="space-y-5 bg-cream-50 p-6 text-center md:p-8">
        <div
          aria-hidden="true"
          className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-semantic-success-bg text-forest-700"
        >
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <div className="space-y-2">
          <Typography variant="h2" as="h2">
            {t("review.savedTitle")}
          </Typography>
          <Typography variant="body" className="mx-auto max-w-xl text-brown-600">
            {t("review.savedDescription")}
          </Typography>
        </div>

        {storageMode === "memory-fallback" && (
          <div
            role="status"
            className="rounded-md border border-semantic-warning/30 bg-semantic-warning-bg px-4 py-3 text-left text-sm text-brown-900"
          >
            {t("review.memoryOnlyWarning")}
          </div>
        )}

        <PhotoStripPreview
          blob={composedStripBlob}
          alt={t("review.stripAlt")}
          placeholder={t("review.stripPlaceholder")}
        />

        <p className="font-mono text-[11px] uppercase tracking-wider text-brown-600">{memoryId}</p>

        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          <Button size="lg" leftIcon={<Images className="h-5 w-5" />} onClick={onOpenMemories}>
            {t("review.openMemories")}
          </Button>
          {onExport && (
            <Button
              variant="secondary"
              size="lg"
              leftIcon={<Download className="h-5 w-5" />}
              onClick={onExport}
            >
              {t("review.exportStrip")}
            </Button>
          )}
          <Button
            variant="secondary"
            size="lg"
            leftIcon={<RotateCcw className="h-5 w-5" />}
            onClick={onStartNew}
          >
            {t("review.startNew")}
          </Button>
          <Button
            variant="tertiary"
            size="lg"
            leftIcon={<Home className="h-5 w-5" />}
            onClick={onBackHome}
          >
            {t("review.backHome")}
          </Button>
        </div>
      </Card>
    </div>
  );
}
