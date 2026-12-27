import { useEffect, useId, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { fieldClass, labelClass } from "@/features/shared/ui/fieldStyles";
import { describeLibraryError } from "@/features/shared/ui/storageErrors";
import { ALBUM_LIMITS } from "../services/albumService";

export interface AlbumFormValues {
  name: string;
  description: string;
}

export interface AlbumFormDialogProps {
  open: boolean;
  mode: "create" | "rename";
  initial?: AlbumFormValues;
  onClose: () => void;
  /** Persist the album. Throw to show the error inside the dialog. */
  onSubmit: (values: AlbumFormValues) => Promise<void>;
}

export function AlbumFormDialog({ open, mode, initial, onClose, onSubmit }: AlbumFormDialogProps) {
  const { t } = useTranslation();
  const uid = useId();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setName(initial?.name ?? "");
    setDescription(initial?.description ?? "");
    setError(null);
    // Reset only when the dialog opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const submit = async () => {
    setSaving(true);
    setError(null);
    try {
      await onSubmit({ name, description });
      onClose();
    } catch (submitError) {
      setError(describeLibraryError(submitError, t));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={mode === "create" ? t("memories:album.createTitle") : t("memories:album.editTitle")}
      closeLabel={t("memories:a11y.closeDialog")}
    >
      <div className="space-y-4">
        <div>
          <label htmlFor={`${uid}-name`} className={labelClass}>
            {t("memories:album.name")}
          </label>
          <input
            id={`${uid}-name`}
            value={name}
            maxLength={ALBUM_LIMITS.nameMax + 20}
            onChange={(event) => setName(event.target.value)}
            placeholder={t("memories:album.namePlaceholder")}
            className={fieldClass}
            required
            aria-required="true"
            onKeyDown={(event) => {
              if (event.key === "Enter") void submit();
            }}
          />
        </div>
        <div>
          <label htmlFor={`${uid}-description`} className={labelClass}>
            {t("memories:album.description")}
          </label>
          <textarea
            id={`${uid}-description`}
            rows={3}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder={t("memories:album.descriptionPlaceholder")}
            className={fieldClass}
          />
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
          <Button onClick={() => void submit()} isLoading={saving}>
            {mode === "create" ? t("memories:actions.create") : t("memories:actions.save")}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
