import { useEffect, useId, useState } from "react";
import { ImagePlus } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useStorageRepository } from "@/app/storageContext";
import type { NormalizedAlbum } from "@/domain/models/normalize";
import { usePhotoThumbnails } from "@/features/shared/photoLibrary/usePhotoThumbnails";
import { BlobImage } from "@/features/shared/ui/BlobImage";
import { fieldClass, labelClass } from "@/features/shared/ui/fieldStyles";
import { PhotoPickerDialog } from "@/features/shared/ui/PhotoPickerDialog";
import { describeLibraryError } from "@/features/shared/ui/storageErrors";
import { useUiStore } from "@/stores/uiStore";
import { MEMORY_LIMITS, createMemory } from "../services/memoryService";

export interface CreateMemoryDialogProps {
  open: boolean;
  albums: readonly NormalizedAlbum[];
  /** Photo ids to start with (e.g. when launched from an album). */
  initialPhotoIds?: readonly string[];
  initialAlbumId?: string;
  onClose: () => void;
  onCreated: () => void | Promise<void>;
}

export function CreateMemoryDialog({
  open,
  albums,
  initialPhotoIds = [],
  initialAlbumId = "",
  onClose,
  onCreated,
}: CreateMemoryDialogProps) {
  const { t } = useTranslation();
  const repo = useStorageRepository();
  const pushToast = useUiStore((state) => state.pushToast);
  const uid = useId();

  const [title, setTitle] = useState("");
  const [caption, setCaption] = useState("");
  const [albumId, setAlbumId] = useState(initialAlbumId);
  const [photoIds, setPhotoIds] = useState<string[]>([...initialPhotoIds]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setTitle("");
    setCaption("");
    setAlbumId(initialAlbumId);
    setPhotoIds([...initialPhotoIds]);
    setError(null);
    // Reset only when the dialog opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const thumbs = usePhotoThumbnails(photoIds);

  const handleCreate = async () => {
    setSaving(true);
    setError(null);
    try {
      await createMemory(repo, { title, caption, photoIds, albumId: albumId || undefined });
      pushToast({ type: "success", message: t("memories:toast.memoryCreated") });
      await onCreated();
      onClose();
    } catch (createError) {
      setError(describeLibraryError(createError, t));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Modal
        open={open}
        onClose={onClose}
        title={t("memories:memory.createTitle")}
        closeLabel={t("memories:a11y.closeDialog")}
      >
        <div className="space-y-4">
          <div>
            <label htmlFor={`${uid}-title`} className={labelClass}>
              {t("memories:memory.title")}
            </label>
            <input
              id={`${uid}-title`}
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={MEMORY_LIMITS.titleMax + 20}
              placeholder={t("memories:memory.titlePlaceholder")}
              className={fieldClass}
              required
              aria-required="true"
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
          {albums.length > 0 && (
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
          )}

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
            {photoIds.length > 0 && (
              <ul className="grid grid-cols-4 gap-2" aria-label={t("memories:a11y.photoGrid")}>
                {photoIds.map((photoId, index) => (
                  <li
                    key={photoId}
                    className="aspect-square overflow-hidden rounded-md bg-cream-200"
                  >
                    <BlobImage
                      blob={thumbs[photoId]}
                      alt={t("memories:memory.photoAlt", { index: index + 1 })}
                      className="h-full w-full object-cover"
                    />
                  </li>
                ))}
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

          <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
            <Button variant="tertiary" onClick={onClose}>
              {t("memories:actions.cancel")}
            </Button>
            <Button onClick={() => void handleCreate()} isLoading={saving}>
              {saving ? t("memories:actions.creating") : t("memories:actions.create")}
            </Button>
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
    </>
  );
}
