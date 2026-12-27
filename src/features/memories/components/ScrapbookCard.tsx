import { Link } from "react-router-dom";
import { BookHeart } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { ScrapbookRecord } from "@/domain/models/creative";
import { BlobImage } from "@/features/shared/ui/BlobImage";

export function ScrapbookCard({
  scrapbook,
  dateLabel,
}: {
  scrapbook: ScrapbookRecord;
  dateLabel: string;
}) {
  const { t } = useTranslation("memories");
  const title = scrapbook.title.trim() || t("scrapbookCard.untitled");
  const filled = scrapbook.slots.filter((slot) => slot.photoId).length;
  return (
    <Link
      to={`/memories/scrapbooks/${scrapbook.id}`}
      data-testid="scrapbook-card"
      aria-label={t("a11y.openScrapbook", { title })}
      className="block rounded-sm bg-cream-50 p-3 pb-4 shadow-polaroid transition-transform duration-200 hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      <div className="flex aspect-square w-full items-center justify-center overflow-hidden bg-cream-200 text-brown-300">
        {scrapbook.renderedPreviewBlob ? (
          <BlobImage
            blob={scrapbook.renderedPreviewBlob}
            alt=""
            className="h-full w-full object-cover"
          />
        ) : (
          <BookHeart className="h-10 w-10" aria-hidden="true" />
        )}
      </div>
      <p className="mt-3 truncate font-display text-lg font-semibold text-brown-900">{title}</p>
      <p className="font-sans text-xs text-brown-600">
        {t("scrapbookCard.slotsFilled", { filled, total: scrapbook.slots.length })} ·{" "}
        {t("scrapbookCard.updatedOn", { date: dateLabel })}
      </p>
    </Link>
  );
}
