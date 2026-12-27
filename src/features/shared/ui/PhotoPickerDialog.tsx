import { useCallback, useEffect, useRef, useState } from "react";
import { Check, ImagePlus } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { useStorageRepository } from "@/app/storageContext";
import { useUiStore } from "@/stores/uiStore";
import { importPhotoFile } from "@/features/shared/photoLibrary/importPhoto";
import { BlobImage } from "./BlobImage";
import { describeLibraryError } from "./storageErrors";

export interface PickerPhoto {
  id: string;
  thumbnailBlob: Blob;
  createdAt: number;
}

export interface PhotoPickerDialogProps {
  open: boolean;
  onClose: () => void;
  /** Receives the chosen photo ids. May be async; the dialog closes when it resolves. */
  onConfirm: (photoIds: string[]) => void | Promise<void>;
  /** Allow several photos (default) or exactly one. */
  multiple?: boolean;
  /** Photos that are already used here: shown, but not selectable. */
  excludeIds?: readonly string[];
  title?: string;
  confirmLabel?: string;
}

const PAGE_SIZE = 24;

export function PhotoPickerDialog({
  open,
  onClose,
  onConfirm,
  multiple = true,
  excludeIds = [],
  title,
  confirmLabel,
}: PhotoPickerDialogProps) {
  const { t, i18n } = useTranslation();
  const repo = useStorageRepository();
  const pushToast = useUiStore((state) => state.pushToast);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [photos, setPhotos] = useState<PickerPhoto[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadPage = useCallback(
    async (offset: number) => {
      setLoading(true);
      try {
        const page = await repo.listPhotos({ limit: PAGE_SIZE, offset });
        // Keep only what the grid needs so full-size originals can be garbage collected.
        const light = page.map(({ id, thumbnailBlob, createdAt }) => ({
          id,
          thumbnailBlob,
          createdAt,
        }));
        setPhotos((current) => (offset === 0 ? light : [...current, ...light]));
        setHasMore(page.length === PAGE_SIZE);
        setError(null);
      } catch {
        setError(t("memories:picker.loadFailed"));
      } finally {
        setLoading(false);
      }
    },
    [repo, t],
  );

  useEffect(() => {
    if (!open) return;
    setSelected([]);
    setError(null);
    void loadPage(0);
  }, [open, loadPage]);

  const toggle = (id: string) => {
    setSelected((current) => {
      if (current.includes(id)) return current.filter((value) => value !== id);
      return multiple ? [...current, id] : [id];
    });
  };

  const handleImport = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setImporting(true);
    setError(null);
    const imported: PickerPhoto[] = [];
    try {
      for (const file of Array.from(files)) {
        const photo = await importPhotoFile(file);
        await repo.putPhoto(photo);
        imported.push({
          id: photo.id,
          thumbnailBlob: photo.thumbnailBlob,
          createdAt: photo.createdAt,
        });
      }
      pushToast({ type: "success", message: t("memories:toast.imported") });
    } catch (importError) {
      setError(describeLibraryError(importError, t));
    } finally {
      if (imported.length > 0) {
        setPhotos((current) => [...imported.reverse(), ...current]);
        setSelected((current) =>
          multiple ? [...current, ...imported.map((photo) => photo.id)] : [imported[0]!.id],
        );
      }
      setImporting(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleConfirm = async () => {
    setConfirming(true);
    try {
      await onConfirm(selected);
      onClose();
    } catch (confirmError) {
      setError(describeLibraryError(confirmError, t));
    } finally {
      setConfirming(false);
    }
  };

  const formatter = new Intl.DateTimeFormat(i18n.language, { dateStyle: "medium" });

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title ?? t("memories:picker.title")}
      closeLabel={t("memories:a11y.closeDialog")}
      size="lg"
    >
      <div className="space-y-4">
        <p className="font-sans text-sm text-brown-600">{t("memories:picker.hint")}</p>

        <div className="flex flex-wrap items-center gap-3">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple={multiple}
            className="sr-only"
            data-testid="photo-import-input"
            aria-label={t("memories:picker.import")}
            tabIndex={-1}
            onChange={(event) => void handleImport(event.target.files)}
          />
          <Button
            variant="tertiary"
            leftIcon={<ImagePlus className="h-4 w-4" aria-hidden="true" />}
            isLoading={importing}
            onClick={() => fileInputRef.current?.click()}
          >
            {importing ? t("memories:picker.importing") : t("memories:picker.import")}
          </Button>
          <span aria-live="polite" className="font-sans text-sm font-medium text-brown-600">
            {t("memories:picker.selected", { count: selected.length })}
          </span>
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-md border border-semantic-error px-3 py-2 text-sm text-semantic-error"
          >
            {error}
          </p>
        )}

        {photos.length === 0 && !loading ? (
          <p className="rounded-md bg-cream-200 px-4 py-8 text-center font-sans text-sm text-brown-600">
            {t("memories:picker.empty")}
          </p>
        ) : (
          <ul
            aria-label={t("memories:a11y.photoGrid")}
            className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5"
          >
            {photos.map((photo) => {
              const isExcluded = excludeIds.includes(photo.id);
              const isSelected = selected.includes(photo.id);
              return (
                <li key={photo.id}>
                  <button
                    type="button"
                    data-testid="picker-photo"
                    aria-pressed={isSelected}
                    disabled={isExcluded}
                    aria-label={`${t("memories:picker.photoLabel", { date: formatter.format(photo.createdAt) })}${isExcluded ? ` — ${t("memories:picker.alreadyAdded")}` : ""}`}
                    onClick={() => toggle(photo.id)}
                    className={`relative block aspect-square w-full overflow-hidden rounded-md border-2 bg-cream-200 transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                      isSelected
                        ? "border-burgundy-600"
                        : "border-transparent hover:border-gold-400"
                    }`}
                  >
                    <BlobImage
                      blob={photo.thumbnailBlob}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                    {isSelected && (
                      <span className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-burgundy-600 text-cream-50">
                        <Check className="h-4 w-4" aria-hidden="true" />
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        {hasMore && (
          <div className="text-center">
            <Button
              variant="tertiary"
              isLoading={loading}
              onClick={() => void loadPage(photos.length)}
            >
              {t("memories:actions.loadMore")}
            </Button>
          </div>
        )}

        <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
          <Button variant="tertiary" onClick={onClose}>
            {t("memories:actions.cancel")}
          </Button>
          <Button
            onClick={() => void handleConfirm()}
            disabled={selected.length === 0}
            isLoading={confirming}
          >
            {confirmLabel ?? t("memories:picker.confirm")}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
