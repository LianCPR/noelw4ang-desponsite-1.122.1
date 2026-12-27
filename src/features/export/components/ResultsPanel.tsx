import { AlertCircle, CheckCircle2, Clock, Loader2, XCircle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/Button";
import type { BatchEntry } from "../services/ExportService";
import type { RunPhase } from "../hooks/useExportCenter";

export interface ResultsPanelProps {
  entries: BatchEntry[];
  phase: RunPhase;
  canShare: boolean;
  onCancel: () => void;
  onRetry: () => void;
  onDownload: (entry: BatchEntry) => void;
  onDownloadAll: () => void;
  onShare: (entries: readonly BatchEntry[]) => void;
  onReset: () => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

const STATUS_ICON = {
  queued: Clock,
  running: Loader2,
  done: CheckCircle2,
  failed: XCircle,
  cancelled: AlertCircle,
} as const;

export function ResultsPanel({
  entries,
  phase,
  canShare,
  onCancel,
  onRetry,
  onDownload,
  onDownloadAll,
  onShare,
  onReset,
}: ResultsPanelProps) {
  const { t } = useTranslation("export");
  const total = entries.length;
  const done = entries.filter((entry) => entry.status === "done");
  const failed = entries.filter((entry) => entry.status === "failed");
  const cancelled = entries.filter((entry) => entry.status === "cancelled");
  const busy = phase === "running" || phase === "cancelling";
  const overall =
    total === 0
      ? 0
      : Math.round(
          (entries.reduce((sum, entry) => sum + (entry.status === "done" ? 1 : entry.progress), 0) /
            total) *
            100,
        );

  return (
    <section aria-labelledby="results-heading" data-testid="export-results" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="results-heading" className="font-display text-2xl font-semibold text-brown-900">
          {t("progress.heading")}
        </h2>
        <p className="font-sans text-sm font-semibold text-brown-900">
          {t("progress.summary", { done: done.length, total })}
          {failed.length > 0 && (
            <span className="ml-2 text-semantic-error">
              · {t("progress.failedCount", { count: failed.length })}
            </span>
          )}
        </p>
      </div>

      <div
        role="progressbar"
        aria-label={t("progress.listLabel")}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={overall}
        className="h-2 w-full overflow-hidden rounded-full bg-cream-300"
      >
        <div
          className="h-full rounded-full bg-burgundy-600 transition-[width] duration-300 motion-reduce:transition-none"
          style={{ width: `${overall}%` }}
        />
      </div>

      {/* Announced politely to screen readers once the whole run is over. */}
      <p role="status" aria-live="polite" className="sr-only">
        {phase === "finished"
          ? t("progress.finished", {
              done: done.length,
              failed: failed.length,
              cancelled: cancelled.length,
            })
          : phase === "cancelling"
            ? t("progress.cancelling")
            : ""}
      </p>

      <ul aria-label={t("progress.listLabel")} className="space-y-2">
        {entries.map((entry) => {
          const Icon = STATUS_ICON[entry.status];
          const statusText = t(`progress.status.${entry.status}`);
          return (
            <li
              key={entry.item.key}
              data-testid="export-entry"
              data-status={entry.status}
              className="rounded-md border border-brown-300/60 bg-cream-50 p-3"
            >
              <div className="flex flex-wrap items-center gap-3">
                <Icon
                  className={`h-5 w-5 shrink-0 ${
                    entry.status === "done"
                      ? "text-forest-700"
                      : entry.status === "failed"
                        ? "text-semantic-error"
                        : "text-brown-600"
                  } ${entry.status === "running" ? "animate-spin motion-reduce:animate-none" : ""}`}
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <p className="break-all font-sans text-sm font-semibold text-brown-900">
                    {entry.filename}
                  </p>
                  <p className="font-sans text-xs text-brown-600">
                    <span className="font-semibold">{statusText}</span>
                    {entry.result && (
                      <>
                        {" · "}
                        {t("progress.size", {
                          width: entry.result.width,
                          height: entry.result.height,
                          size: formatBytes(entry.result.bytes),
                        })}
                      </>
                    )}
                  </p>
                  {entry.result?.passthrough && (
                    <p className="font-sans text-xs text-brown-600">{t("progress.passthrough")}</p>
                  )}
                  {entry.result?.fontsFallback && (
                    <p className="font-sans text-xs text-brown-600">
                      {t("progress.fontsFallback")}
                    </p>
                  )}
                  {entry.error && entry.status === "failed" && (
                    <p role="alert" className="font-sans text-xs text-semantic-error">
                      {t(`errors.${entry.error.code}`)}
                    </p>
                  )}
                </div>
                <div className="flex gap-2">
                  {entry.status === "done" && (
                    <>
                      <Button variant="tertiary" onClick={() => onDownload(entry)}>
                        {t("actions.download")}
                        <span className="sr-only"> {entry.filename}</span>
                      </Button>
                      {canShare && (
                        <Button variant="tertiary" onClick={() => onShare([entry])}>
                          {t("actions.share")}
                          <span className="sr-only"> {entry.filename}</span>
                        </Button>
                      )}
                    </>
                  )}
                </div>
              </div>
              {entry.status === "running" && (
                <div
                  className="mt-2 h-1 overflow-hidden rounded-full bg-cream-300"
                  aria-hidden="true"
                >
                  <div
                    className="h-full bg-gold-400"
                    style={{ width: `${Math.round(entry.progress * 100)}%` }}
                  />
                </div>
              )}
            </li>
          );
        })}
      </ul>

      <div role="group" aria-label={t("a11y.exportActions")} className="flex flex-wrap gap-3">
        {busy && (
          <Button variant="tertiary" onClick={onCancel} disabled={phase === "cancelling"}>
            {phase === "cancelling" ? t("progress.cancelling") : t("actions.cancel")}
          </Button>
        )}
        {!busy && failed.length + cancelled.length > 0 && (
          <Button onClick={onRetry}>{t("actions.retry")}</Button>
        )}
        {!busy && done.length > 1 && (
          <Button variant="tertiary" onClick={onDownloadAll}>
            {t("actions.downloadAll")}
          </Button>
        )}
        {!busy && done.length > 1 && canShare && (
          <Button variant="tertiary" onClick={() => onShare(done)}>
            {t("actions.shareAll")}
          </Button>
        )}
        {!busy && (
          <Button variant="tertiary" onClick={onReset}>
            {t("actions.newExport")}
          </Button>
        )}
      </div>
      {!busy && done.length > 0 && !canShare && (
        <p className="font-sans text-xs text-brown-600">{t("share.unsupported")}</p>
      )}
      {!busy && done.length > 0 && canShare && (
        <p className="font-sans text-xs text-brown-600">{t("share.note")}</p>
      )}
    </section>
  );
}
