import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Download,
  ImagePlus,
  Pencil,
  Star,
  Trash2,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  Button,
  Container,
  EmptyState,
  ErrorState,
  LoadingIndicator,
  Typography,
} from "@/components/ui";
import { useStorageRepository } from "@/app/storageContext";
import { normalizeAlbum, type NormalizedAlbum } from "@/domain/models/normalize";
import { usePhotoThumbnails } from "@/features/shared/photoLibrary/usePhotoThumbnails";
import { BlobImage } from "@/features/shared/ui/BlobImage";
import { ConfirmDialog } from "@/features/shared/ui/ConfirmDialog";
import { PhotoPickerDialog } from "@/features/shared/ui/PhotoPickerDialog";
import { describeLibraryError } from "@/features/shared/ui/storageErrors";
import { useUiStore } from "@/stores/uiStore";
import { AlbumFormDialog } from "./components/AlbumFormDialog";
import { MemoryCard } from "./components/MemoryCard";
import { MemoryDetailDialog } from "./components/MemoryDetailDialog";
import { useLibrary } from "./hooks/useLibrary";
import {
  addPhotosToAlbum,
  deleteAlbum,
  removePhotosFromAlbum,
  reorderAlbumPhotos,
  setAlbumCover,
  updateAlbum,
} from "./services/albumService";
import { setMemoryFavorite } from "./services/memoryService";

export default function AlbumDetailPage() {
  const { albumId = "" } = useParams();
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const repo = useStorageRepository();
  const pushToast = useUiStore((state) => state.pushToast);
  const library = useLibrary();

  const [album, setAlbum] = useState<NormalizedAlbum | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "missing" | "error">("loading");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [openMemoryId, setOpenMemoryId] = useState<string | null>(null);

  const formatter = useMemo(
    () => new Intl.DateTimeFormat(i18n.language, { dateStyle: "medium" }),
    [i18n.language],
  );

  const load = useCallback(async () => {
    try {
      const stored = await repo.getAlbum(albumId);
      if (!stored) {
        setState("missing");
        return;
      }
      setAlbum(normalizeAlbum(stored));
      setState("ready");
    } catch {
      setState("error");
    }
  }, [repo, albumId]);

  useEffect(() => {
    void load();
  }, [load]);

  const thumbs = usePhotoThumbnails(album?.photoIds ?? []);
  const albumMemories = library.memories.filter((memory) => memory.albumId === albumId);
  const openMemory = library.memories.find((memory) => memory.id === openMemoryId) ?? null;

  const run = async (
    action: () => Promise<unknown>,
    successKey?: string,
    successParams?: Record<string, unknown>,
  ) => {
    setError(null);
    try {
      await action();
      if (successKey) pushToast({ type: "success", message: t(successKey, successParams) });
      await load();
    } catch (actionError) {
      setError(describeLibraryError(actionError, t));
    }
  };

  if (state === "loading") {
    return (
      <Container className="py-16">
        <LoadingIndicator label={t("common:status.loading")} />
      </Container>
    );
  }

  const backLink = (
    <Link to="/memories">
      <Button variant="tertiary" leftIcon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}>
        {t("memories:actions.back")}
      </Button>
    </Link>
  );

  if (state === "missing" || state === "error" || !album) {
    return (
      <Container className="py-12">
        {state === "error" ? (
          <ErrorState
            title={t("memories:errors.loadFailed")}
            description={t("memories:errors.generic")}
            action={backLink}
          />
        ) : (
          <EmptyState
            title={t("memories:album.notFoundTitle")}
            description={t("memories:album.notFoundBody")}
            action={backLink}
          />
        )}
      </Container>
    );
  }

  const total = album.photoIds.length;

  return (
    <Container className="py-8 md:py-12">
      <Link
        to="/memories"
        className="mb-6 inline-flex min-h-[44px] items-center gap-2 font-sans text-sm font-semibold text-burgundy-600 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {t("memories:actions.back")}
      </Link>

      <header className="mb-8 grid items-center gap-6 md:grid-cols-[220px_minmax(0,1fr)]">
        <div className="mx-auto w-full max-w-[220px] rounded-sm bg-cream-50 p-3 pb-5 shadow-polaroid">
          <div className="flex aspect-square items-center justify-center overflow-hidden bg-cream-200 text-brown-300">
            {album.coverThumbnailBlob ? (
              <BlobImage
                blob={album.coverThumbnailBlob}
                alt={t("memories:album.coverAlt", { name: album.name })}
                className="h-full w-full object-cover"
              />
            ) : (
              <ImagePlus className="h-10 w-10" aria-hidden="true" />
            )}
          </div>
        </div>
        <div className="space-y-3">
          <Typography variant="h1" as="h1">
            {album.name}
          </Typography>
          {album.description && <Typography variant="bodyLg">{album.description}</Typography>}
          <p className="font-sans text-sm text-brown-600">
            {t("memories:album.photoCount", { count: total })} ·{" "}
            {t("memories:album.memoryCount", { count: albumMemories.length })} ·{" "}
            {t("memories:album.createdOn", { date: formatter.format(album.createdAt) })} ·{" "}
            {t("memories:album.updatedOn", { date: formatter.format(album.updatedAt) })}
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Button
              leftIcon={<ImagePlus className="h-4 w-4" aria-hidden="true" />}
              onClick={() => setPickerOpen(true)}
            >
              {t("memories:actions.addPhotos")}
            </Button>
            {total > 0 && (
              <Link
                to={`/export?kind=album&id=${encodeURIComponent(album.id)}&from=${encodeURIComponent(`/memories/albums/${album.id}`)}`}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-brown-300 bg-cream-50 px-4 font-sans text-[15px] font-semibold text-brown-900 hover:bg-cream-200"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                {t("memories:actions.export")}
              </Link>
            )}
            <Button
              variant="tertiary"
              leftIcon={<Pencil className="h-4 w-4" aria-hidden="true" />}
              onClick={() => setRenaming(true)}
            >
              {t("memories:actions.rename")}
            </Button>
            <Button
              variant="tertiary"
              className="text-semantic-error"
              leftIcon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
              onClick={() => setConfirmingDelete(true)}
            >
              {t("memories:actions.delete")}
            </Button>
          </div>
        </div>
      </header>

      {error && (
        <p
          role="alert"
          className="mb-6 rounded-md border border-semantic-error px-3 py-2 text-sm text-semantic-error"
        >
          {error}
        </p>
      )}

      <section aria-labelledby="album-photos-heading" className="mb-12">
        <h2
          id="album-photos-heading"
          className="mb-4 font-display text-2xl font-semibold text-brown-900"
        >
          {t("memories:album.photos")}
        </h2>
        {total === 0 ? (
          <EmptyState
            icon={<ImagePlus className="h-6 w-6" />}
            title={t("memories:album.emptyTitle")}
            description={t("memories:album.emptyBody")}
            action={
              <Button onClick={() => setPickerOpen(true)}>{t("memories:actions.addPhotos")}</Button>
            }
          />
        ) : (
          <ul
            aria-label={t("memories:a11y.photoGrid")}
            className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
          >
            {album.photoIds.map((photoId, index) => {
              const isCover = album.coverPhotoId === photoId;
              const position = t("memories:album.position", { index: index + 1, total });
              return (
                <li
                  key={photoId}
                  data-testid="album-photo"
                  className="space-y-2 rounded-sm bg-cream-50 p-2 pb-3 shadow-polaroid"
                >
                  <div
                    className={`relative aspect-square overflow-hidden bg-cream-200 ${isCover ? "ring-2 ring-burgundy-600" : ""}`}
                  >
                    <BlobImage
                      blob={thumbs[photoId]}
                      alt={position}
                      className="h-full w-full object-cover"
                    />
                    {isCover && (
                      <span className="absolute left-1.5 top-1.5 inline-flex items-center gap-1 rounded-sm bg-burgundy-600 px-1.5 py-0.5 font-sans text-[11px] font-semibold text-cream-50">
                        <Star className="h-3 w-3" aria-hidden="true" />
                        {t("memories:album.coverBadge")}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      disabled={index === 0}
                      aria-label={`${t("memories:actions.moveEarlier")} — ${position}`}
                      onClick={() =>
                        void run(
                          () => reorderAlbumPhotos(repo, album.id, index, index - 1),
                          "memories:toast.reordered",
                          {
                            position: index,
                          },
                        )
                      }
                      className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md border border-brown-300 text-brown-900 hover:bg-cream-200 disabled:opacity-40"
                    >
                      <ArrowUp className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={index === total - 1}
                      aria-label={`${t("memories:actions.moveLater")} — ${position}`}
                      onClick={() =>
                        void run(
                          () => reorderAlbumPhotos(repo, album.id, index, index + 1),
                          "memories:toast.reordered",
                          {
                            position: index + 2,
                          },
                        )
                      }
                      className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md border border-brown-300 text-brown-900 hover:bg-cream-200 disabled:opacity-40"
                    >
                      <ArrowDown className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={isCover}
                      aria-label={`${t("memories:actions.setCover")} — ${position}`}
                      onClick={() =>
                        void run(
                          () => setAlbumCover(repo, album.id, photoId),
                          "memories:toast.coverChanged",
                        )
                      }
                      className="min-h-[40px] rounded-md border border-brown-300 px-2 font-sans text-xs font-semibold text-brown-900 hover:bg-cream-200 disabled:opacity-40"
                    >
                      {t("memories:actions.setCover")}
                    </button>
                    <button
                      type="button"
                      aria-label={`${t("memories:actions.remove")} — ${position}`}
                      onClick={() =>
                        void run(
                          () => removePhotosFromAlbum(repo, album.id, [photoId]),
                          "memories:toast.photoRemoved",
                        )
                      }
                      className="min-h-[40px] rounded-md border border-brown-300 px-2 font-sans text-xs font-semibold text-semantic-error hover:bg-cream-200"
                    >
                      {t("memories:actions.remove")}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {albumMemories.length > 0 && (
        <section aria-labelledby="album-memories-heading">
          <h2
            id="album-memories-heading"
            className="mb-4 font-display text-2xl font-semibold text-brown-900"
          >
            {t("memories:album.memoriesIn")}
          </h2>
          <ul className="grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-3 lg:grid-cols-4">
            {albumMemories.map((memory) => (
              <li key={memory.id}>
                <MemoryCard
                  memory={memory}
                  dateLabel={formatter.format(memory.createdAt)}
                  onOpen={(selected) => setOpenMemoryId(selected.id)}
                  onToggleFavorite={(selected) =>
                    void setMemoryFavorite(repo, selected.id, !selected.favorite).then(() =>
                      library.reload(),
                    )
                  }
                />
              </li>
            ))}
          </ul>
        </section>
      )}

      <PhotoPickerDialog
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        excludeIds={album.photoIds}
        onConfirm={async (ids) => {
          await addPhotosToAlbum(repo, album.id, ids);
          pushToast({ type: "success", message: t("memories:toast.photosAdded") });
          await load();
        }}
      />
      <AlbumFormDialog
        open={renaming}
        mode="rename"
        initial={{ name: album.name, description: album.description ?? "" }}
        onClose={() => setRenaming(false)}
        onSubmit={async (values) => {
          await updateAlbum(repo, album.id, values);
          pushToast({ type: "success", message: t("memories:toast.albumSaved") });
          await load();
        }}
      />
      <ConfirmDialog
        open={confirmingDelete}
        title={t("memories:album.deleteTitle")}
        message={t("memories:album.deleteBody", { name: album.name })}
        confirmLabel={t("memories:album.deleteConfirm")}
        cancelLabel={t("memories:actions.cancel")}
        busy={deleting}
        onConfirm={async () => {
          setDeleting(true);
          try {
            await deleteAlbum(repo, album.id);
            pushToast({ type: "success", message: t("memories:toast.albumDeleted") });
            navigate("/memories");
          } catch (deleteError) {
            setConfirmingDelete(false);
            setError(describeLibraryError(deleteError, t));
          } finally {
            setDeleting(false);
          }
        }}
        onCancel={() => setConfirmingDelete(false)}
      />
      <MemoryDetailDialog
        memory={openMemory}
        albums={library.albums}
        onClose={() => setOpenMemoryId(null)}
        onChanged={library.reload}
      />
    </Container>
  );
}
