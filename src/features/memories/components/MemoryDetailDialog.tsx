import { useEffect, useId, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Download, Heart, ImagePlus, Stamp, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useStorageRepository } from "@/app/storageContext";
import {
  getMemoryDisplayBlob,
  type NormalizedAlbum,
  type NormalizedMemory,
} from "@/domain/models/normalize";
import { usePhotoThumbnails } from "@/features/shared/photoLibrary/usePhotoThumbnails";
import { BlobImage } from "@/features/shared/ui/BlobImage";
import { ConfirmDialog } from "@/features/shared/ui/ConfirmDialog";
import { fieldClass, labelClass } from "@/features/shared/ui/fieldStyles";
import { PhotoPickerDialog } from "@/features/shared/ui/PhotoPickerDialog";
import { describeLibraryError } from "@/features/shared/ui/storageErrors";
import { useUiStore } from "@/stores/uiStore";
import {
  MEMORY_LIMITS,
  deleteMemory,
  setMemoryFavorite,
  updateMemory,
} from "../services/memoryService";
import { countPhotosOnlyUsedByMemory } from "../services/photoReferences";

export interface MemoryDetailDialogProps {
  memory: NormalizedMemory | null;
  albums: readonly NormalizedAlbum[];
  onClose: () => void;
  /** Called after anything was saved or deleted so the dashboard can reload. */
  onChanged: () => void | Promise<void>;
}

export function MemoryDetailDialog({
  memory,
  albums,
  onClose,
  onChanged,
}: MemoryDetailDialogProps) {
  const { t, i18n } = useTranslation();
  const repo = useStorageRepository();
  const pushToast = useUiStore((state) => state.pushToast);
  const uid = useId();

  const [title, setTitle] = useState("");
  const [caption, setCaption] = useState("");
  const [albumId, setAlbumId] = useState("");
  const [photoIds, setPhotoIds] = useState<string[]>([]);
  const [coverId, setCoverId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [exclusivePhotoCount, setExclusivePhotoCount] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const [coverOriginal, setCoverOriginal] = useState<Blob | null>(null);

  // Re-seed the form only when a different memory is opened, never when the same one reloads,
  // so a favorite toggle cannot wipe edits the user is typing.
  useEffect(() => {
    if (!memory) return;
    setTitle(memory.title);
    setCaption(memory.caption);
    setAlbumId(memory.albumId ?? "");
    setPhotoIds(memory.photoIds);
    setCoverId(memory.coverPhotoId ?? null);
    setError(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [memory?.id]);

  const kind = memory?.projectSnapshot?.kind ?? "single";
  // Memories created from library photos preview their cover; composed ones keep their composition.
  const isSingle = memory?.previewKind === "cover";
  const effectiveCoverId = coverId ?? (isSingle ? (photoIds[0] ?? null) : null);

  // A photo-only memory previews its cover at full quality; a composed strip/postcard shows the composition.
  useEffect(() => {
    let cancelled = false;
    setCoverOriginal(null);
    if (!memory || !isSingle || !effectiveCoverId) return;
    void repo
      .getPhoto(effectiveCoverId)
      .then((photo) => {
        if (!cancelled) setCoverOriginal(photo?.originalBlob ?? null);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [repo, memory, isSingle, effectiveCoverId]);

  const thumbs = usePhotoThumbnails(photoIds);
  const formatter = useMemo(
    () => new Intl.DateTimeFormat(i18n.language, { dateStyle: "medium" }),
    [i18n.language],
  );

  if (!memory) return null;
  const heading = title.trim() || t(`memories:kind.${kind}`);
  const previewBlob = isSingle
    ? (coverOriginal ?? getMemoryDisplayBlob(memory))
    : memory.renderedPreviewBlob;

  const dirty =
    title !== memory.title ||
    caption !== memory.caption ||
    albumId !== (memory.albumId ?? "") ||
    coverId !== (memory.coverPhotoId ?? null) ||
    photoIds.join("|") !== memory.photoIds.join("|");

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      await updateMemory(repo, memory.id, {
        title,
        caption,
        albumId: albumId === "" ? null : albumId,
        photoIds,
        coverPhotoId: coverId,
      });
      pushToast({ type: "success", message: t("memories:toast.memorySaved") });
      await onChanged();
      onClose();
    } catch (saveError) {
      setError(describeLibraryError(saveError, t));
    } finally {
      setSaving(false);
    }
  };

  const handleFavorite = async () => {
    try {
      const next = !memory.favorite;
      await setMemoryFavorite(repo, memory.id, next);
      pushToast({
        type: "success",
        message: t(next ? "memories:toast.favoriteAdded" : "memories:toast.favoriteRemoved"),
      });
      await onChanged();
    } catch (favoriteError) {
      setError(describeLibraryError(favoriteError, t));
    }
  };

  const askDelete = async () => {
    try {
      setExclusivePhotoCount(await countPhotosOnlyUsedByMemory(repo, memory.id));
    } catch {
      setExclusivePhotoCount(0);
    }
    setConfirmingDelete(true);
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteMemory(repo, memory.id);
      pushToast({ type: "success", message: t("memories:toast.memoryDeleted") });
      setConfirmingDelete(false);
      await onChanged();
      onClose();
    } catch (deleteError) {
      setConfirmingDelete(false);
      setError(describeLibraryError(deleteError, t));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <Modal
        open
        onClose={onClose}
        title={t("memories:memory.detailsTitle")}
        closeLabel={t("memories:a11y.closeDialog")}
        size="lg"
      >
        <div className="grid gap-6 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
          <div>
            <div className="rounded-sm bg-cream-50 p-3 shadow-polaroid">
              <div className="flex max-h-[420px] items-center justify-center overflow-hidden bg-cream-200">
                <BlobImage
                  blob={previewBlob}
                  alt={t("memories:memory.previewAlt", { title: heading })}
                  className="max-h-[420px] w-full object-contain"
                />
              </div>
            </div>
            <p className="mt-3 font-sans text-xs text-brown-600">
              {t("memories:memory.created", { date: formatter.format(memory.createdAt) })} ·{" "}
              {t("memories:memory.updated", { date: formatter.format(memory.updatedAt) })}
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label htmlFor={`${uid}-title`} className={labelClass}>
                {t("memories:memory.title")}
              </label>
              <input
                id={`${uid}-title`}
                value={title}
                maxLength={MEMORY_LIMITS.titleMax + 20}
                onChange={(event) => setTitle(event.target.value)}
                placeholder={t("memories:memory.titlePlaceholder")}
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor={`${uid}-caption`} className={labelClass}>
                {t("memories:memory.caption")}
              </label>
              <textarea
                id={`${uid}-caption`}
                rows={3}
                value={caption}
                onChange={(event) => setCaption(event.target.value)}
                placeholder={t("memories:memory.captionPlaceholder")}
                className={fieldClass}
              />
            </div>
            <div>
              <label htmlFor={`${uid}-album`} className={labelClass}>
                {t("memories:memory.album")}
              </label>
              <select
                id={`${uid}-album`}
                value={albumId}
                onChange={(event) => setAlbumId(event.target.value)}
                className={fieldClass}
              >
                <option value="">{t("memories:memory.noAlbum")}</option>
                {albums.map((album) => (
                  <option key={album.id} value={album.id}>
                    {album.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between gap-3">
                <p className="font-sans text-sm font-semibold text-brown-900">
                  {t("memories:memory.photos")}{" "}
                  <span className="font-normal text-brown-600">
                    · {t("memories:memory.photosCount", { count: photoIds.length })}
                  </span>
                </p>
                <Button
                  variant="tertiary"
                  leftIcon={<ImagePlus className="h-4 w-4" aria-hidden="true" />}
                  onClick={() => setPickerOpen(true)}
                >
                  {t("memories:actions.addPhotos")}
                </Button>
              </div>
              {!isSingle && (
                <p className="mb-2 font-sans text-xs text-brown-600">
                  {t("memories:memory.stripNote")}
                </p>
              )}
              {photoIds.length === 0 ? (
                <p className="rounded-md bg-cream-200 px-3 py-4 text-center font-sans text-sm text-brown-600">
                  {t("memories:memory.noPhotos")}
                </p>
              ) : (
                <ul
                  className="grid grid-cols-2 gap-3 sm:grid-cols-3"
                  aria-label={t("memories:a11y.photoGrid")}
                >
                  {photoIds.map((photoId, index) => {
                    const isCover = photoId === effectiveCoverId;
                    const label = t("memories:memory.photoAlt", { index: index + 1 });
                    return (
                      <li key={photoId} className="space-y-1.5" data-testid="memory-photo">
                        <div
                          className={`relative aspect-square overflow-hidden rounded-md border-2 bg-cream-200 ${
                            isCover ? "border-burgundy-600" : "border-transparent"
                          }`}
                        >
                          <BlobImage
                            blob={thumbs[photoId]}
                            alt={label}
                            className="h-full w-full object-cover"
                          />
                          {isCover && (
                            <span className="absolute left-1.5 top-1.5 rounded-sm bg-burgundy-600 px-1.5 py-0.5 font-sans text-[11px] font-semibold text-cream-50">
                              {t("memories:memory.cover")}
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            disabled={isCover}
                            aria-label={`${t("memories:actions.setCover")} — ${label}`}
                            onClick={() => setCoverId(photoId)}
                            className="min-h-[36px] rounded-md border border-brown-300 px-2 font-sans text-xs font-semibold text-brown-900 hover:bg-cream-200 disabled:opacity-40"
                          >
                            {t("memories:actions.setCover")}
                          </button>
                          <button
                            type="button"
                            disabled={isSingle && photoIds.length === 1}
                            aria-label={`${t("memories:actions.remove")} — ${label}`}
                            onClick={() => {
                              setPhotoIds((current) => current.filter((id) => id !== photoId));
                              setCoverId((current) => (current === photoId ? null : current));
                            }}
                            className="min-h-[36px] rounded-md border border-brown-300 px-2 font-sans text-xs font-semibold text-semantic-error hover:bg-cream-200 disabled:opacity-40"
                          >
                            {t("memories:actions.remove")}
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-md border border-semantic-error px-3 py-2 text-sm text-semantic-error"
              >
                {error}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3 border-t border-brown-300/40 pt-4">
              <Button
                variant="tertiary"
                aria-pressed={memory.favorite}
                leftIcon={
                  <Heart
                    className="h-4 w-4"
                    fill={memory.favorite ? "currentColor" : "none"}
                    aria-hidden="true"
                  />
                }
                onClick={() => void handleFavorite()}
              >
                {memory.favorite ? t("memories:memory.unfavorite") : t("memories:memory.favorite")}
              </Button>
              {effectiveCoverId && (
                <Link
                  to={`/postcards?photoId=${encodeURIComponent(effectiveCoverId)}`}
                  onClick={onClose}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-brown-300 bg-cream-50 px-4 font-sans text-[15px] font-semibold text-brown-900 hover:bg-cream-200"
                >
                  <Stamp className="h-4 w-4" aria-hidden="true" />
                  {t("memories:actions.makePostcard")}
                </Link>
              )}
              <Link
                to={`/export?kind=memory&id=${encodeURIComponent(memory.id)}&from=${encodeURIComponent("/memories")}`}
                onClick={onClose}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-brown-300 bg-cream-50 px-4 font-sans text-[15px] font-semibold text-brown-900 hover:bg-cream-200"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                {t("memories:actions.export")}
              </Link>
              <Button
                variant="tertiary"
                className="text-semantic-error"
                leftIcon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
                onClick={() => void askDelete()}
              >
                {t("memories:actions.delete")}
              </Button>
              <div className="ml-auto flex gap-3">
                <Button variant="tertiary" onClick={onClose}>
                  {t("memories:actions.cancel")}
                </Button>
                <Button onClick={() => void handleSave()} isLoading={saving} disabled={!dirty}>
                  {saving ? t("memories:actions.saving") : t("memories:actions.save")}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </Modal>

      <PhotoPickerDialog
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        excludeIds={photoIds}
        onConfirm={(ids) =>
          setPhotoIds((current) => [...current, ...ids.filter((id) => !current.includes(id))])
        }
      />
      <ConfirmDialog
        open={confirmingDelete}
        title={t("memories:memory.deleteTitle")}
        message={t("memories:memory.deleteBody", { title: heading })}
        detail={
          exclusivePhotoCount > 0
            ? t("memories:memory.deletePhotos", { count: exclusivePhotoCount })
            : undefined
        }
        confirmLabel={t("memories:memory.deleteConfirm")}
        cancelLabel={t("memories:actions.cancel")}
        busy={deleting}
        onConfirm={() => void handleDelete()}
        onCancel={() => setConfirmingDelete(false)}
      />
    </>
  );
}
