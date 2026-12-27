import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/features/shared/ui/ConfirmDialog";
import { useExportHistoryStore } from "@/stores/exportHistoryStore";

export function HistoryPanel() {
  const { t, i18n } = useTranslation("export");
  const entries = useExportHistoryStore((state) => state.entries);
  const clear = useExportHistoryStore((state) => state.clear);
  const [confirming, setConfirming] = useState(false);
  const formatter = useMemo(
    () => new Intl.DateTimeFormat(i18n.language, { dateStyle: "medium", timeStyle: "short" }),
    [i18n.language],
  );

  return (
    <section aria-labelledby="history-heading" className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h2 id="history-heading" className="font-display text-2xl font-semibold text-brown-900">
          {t("history.heading")}
        </h2>
        {entries.length > 0 && (
          <Button variant="tertiary" onClick={() => setConfirming(true)}>
            {t("history.clear")}
          </Button>
        )}
      </div>
      {entries.length === 0 ? (
        <p className="rounded-md bg-cream-200 px-4 py-5 font-sans text-sm text-brown-600">
          {t("history.empty")}
        </p>
      ) : (
        <ul
          data-testid="export-history"
          className="divide-y divide-brown-300/40 rounded-md border border-brown-300/60 bg-cream-50"
        >
          {entries.slice(0, 10).map((entry) => (
            <li
              key={entry.id}
              className="flex flex-wrap items-baseline justify-between gap-2 px-3 py-2"
            >
              <span className="min-w-0 truncate font-sans text-sm font-semibold text-brown-900">
                {entry.filename}
              </span>
              <span className="font-sans text-xs text-brown-600">
                {entry.status === "failed" ? `${t("history.failed")} · ` : ""}
                {t(`entry.${entry.sourceKind}`)} · {formatter.format(entry.exportedAt)}
              </span>
            </li>
          ))}
        </ul>
      )}
      <p className="font-sans text-xs text-brown-600">{t("history.note")}</p>
      <ConfirmDialog
        open={confirming}
        title={t("history.clearTitle")}
        message={t("history.clearBody")}
        confirmLabel={t("history.clearConfirm")}
        cancelLabel={t("memories:actions.cancel")}
        onConfirm={() => {
          clear();
          setConfirming(false);
        }}
        onCancel={() => setConfirming(false)}
      />
    </section>
  );
}
