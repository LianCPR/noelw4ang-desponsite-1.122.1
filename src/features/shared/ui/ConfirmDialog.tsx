import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

export interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  /** Optional second paragraph, e.g. what else will be removed. */
  detail?: string;
  confirmLabel: string;
  cancelLabel: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Confirmation before a destructive action. Cancel is the first focusable control. */
export function ConfirmDialog({
  open,
  title,
  message,
  detail,
  confirmLabel,
  cancelLabel,
  busy = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const { t } = useTranslation("common");
  return (
    <Modal
      open={open}
      onClose={busy ? () => {} : onCancel}
      title={title}
      closeLabel={t("actions.close")}
    >
      <div role="alertdialog" aria-describedby="confirm-dialog-message" className="space-y-3">
        <p id="confirm-dialog-message" className="font-sans text-base text-brown-900">
          {message}
        </p>
        {detail && <p className="font-sans text-sm text-brown-600">{detail}</p>}
        <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
          <Button variant="tertiary" onClick={onCancel} disabled={busy}>
            {cancelLabel}
          </Button>
          <Button variant="destructive" onClick={onConfirm} isLoading={busy}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
