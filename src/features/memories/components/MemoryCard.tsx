import { Heart } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  getMemoryDisplayBlob,
  showsComposition,
  type NormalizedMemory,
} from "@/domain/models/normalize";
import { BlobImage } from "@/features/shared/ui/BlobImage";

export interface MemoryCardProps {
  memory: NormalizedMemory;
  dateLabel: string;
  onOpen: (memory: NormalizedMemory) => void;
  onToggleFavorite: (memory: NormalizedMemory) => void;
}

export function MemoryCard({ memory, dateLabel, onOpen, onToggleFavorite }: MemoryCardProps) {
  const { t } = useTranslation("memories");
  const kind = memory.projectSnapshot?.kind ?? "single";
  const composed = showsComposition(memory);
  const title = memory.title.trim().length > 0 ? memory.title : t(`kind.${kind}`);

  return (
    <article
      data-testid="memory-card"
      className="group relative rounded-sm bg-cream-50 p-3 pb-4 shadow-polaroid transition-transform duration-200 hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      <button
        type="button"
        onClick={() => onOpen(memory)}
        aria-label={t("a11y.openMemory", { title })}
        className="block w-full text-left"
      >
        <div className="relative aspect-[4/5] w-full overflow-hidden bg-cream-200">
          <BlobImage
            blob={getMemoryDisplayBlob(memory)}
            alt=""
            className={`h-full w-full ${composed ? "object-contain p-2" : "object-cover"}`}
          />
        </div>
        <div className="mt-3 space-y-0.5 px-0.5">
          <p className="truncate font-display text-lg font-semibold text-brown-900">{title}</p>
          <p className="font-sans text-xs text-brown-600">
            {t(`kind.${kind}`)} · {dateLabel}
          </p>
          {memory.caption && (
            <p className="line-clamp-2 pt-1 font-sans text-sm text-brown-600">{memory.caption}</p>
          )}
        </div>
      </button>
      <button
        type="button"
        aria-pressed={memory.favorite}
        aria-label={memory.favorite ? t("memory.unfavorite") : t("memory.favorite")}
        onClick={() => onToggleFavorite(memory)}
        className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-cream-50/90 text-burgundy-600 shadow-noel-sm hover:bg-cream-50"
      >
        <Heart
          className="h-5 w-5"
          fill={memory.favorite ? "currentColor" : "none"}
          aria-hidden="true"
        />
      </button>
    </article>
  );
}
