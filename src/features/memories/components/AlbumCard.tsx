import { Link } from "react-router-dom";
import { Images } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { NormalizedAlbum } from "@/domain/models/normalize";
import { BlobImage } from "@/features/shared/ui/BlobImage";

export function AlbumCard({ album }: { album: NormalizedAlbum }) {
  const { t } = useTranslation("memories");
  return (
    <Link
      to={`/memories/albums/${album.id}`}
      data-testid="album-card"
      aria-label={t("a11y.openAlbum", { name: album.name })}
      className="block rounded-sm bg-cream-50 p-3 pb-4 shadow-polaroid transition-transform duration-200 hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      <div className="flex aspect-[4/3] w-full items-center justify-center overflow-hidden bg-cream-200 text-brown-300">
        {album.coverThumbnailBlob ? (
          <BlobImage
            blob={album.coverThumbnailBlob}
            alt=""
            className="h-full w-full object-cover"
          />
        ) : (
          <Images className="h-10 w-10" aria-hidden="true" />
        )}
      </div>
      <p className="mt-3 truncate font-display text-lg font-semibold text-brown-900">
        {album.name}
      </p>
      <p className="font-sans text-xs text-brown-600">
        {t("album.photoCount", { count: album.photoIds.length })}
      </p>
    </Link>
  );
}
