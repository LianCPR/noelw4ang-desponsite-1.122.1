import { useEffect } from "react";
import { X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useUiStore } from "@/stores/uiStore";

export function ToastRegion() {
  const toasts = useUiStore((s) => s.toasts);
  const dismissToast = useUiStore((s) => s.dismissToast);
  const { t } = useTranslation("common");

  useEffect(() => {
    if (toasts.length === 0) return;
    const timer = window.setTimeout(() => {
      const oldest = toasts[0];
      if (oldest) dismissToast(oldest.id);
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [toasts, dismissToast]);

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed right-4 top-4 z-[400] flex w-full max-w-sm flex-col gap-2"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className="pointer-events-auto flex items-center justify-between gap-3 rounded-md border border-brown-300 bg-cream-50 px-4 py-3 text-sm font-medium text-brown-900 shadow-noel-md"
        >
          <span>{toast.message}</span>
          <button
            type="button"
            aria-label={t("actions.close")}
            onClick={() => dismissToast(toast.id)}
            className="rounded p-1 text-brown-600 hover:bg-cream-200"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
}
