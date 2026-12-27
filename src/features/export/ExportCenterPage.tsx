import { Link } from "react-router-dom";
import { ArrowLeft, Camera, Download } from "lucide-react";
import { useTranslation } from "react-i18next";
import {
  Button,
  Container,
  EmptyState,
  ErrorState,
  LoadingIndicator,
  Typography,
} from "@/components/ui";
import { HistoryPanel } from "./components/HistoryPanel";
import { PreviewPanel } from "./components/PreviewPanel";
import { ResultsPanel } from "./components/ResultsPanel";
import { SettingsPanel } from "./components/SettingsPanel";
import { SourcePicker } from "./components/SourcePicker";
import { useExportCenter } from "./hooks/useExportCenter";

export default function ExportCenterPage() {
  const { t } = useTranslation();
  const center = useExportCenter();

  const total = Object.values(center.byTab).reduce((sum, list) => sum + list.length, 0);
  const running = center.phase === "running" || center.phase === "cancelling";
  const showResults = center.entries.length > 0;
  const canStart = center.selectedItems.length > 0 && center.support !== null && !running;

  return (
    <Container className="py-10 md:py-14">
      {center.backTo && (
        <Link
          to={center.backTo}
          className="mb-6 inline-flex min-h-[44px] items-center gap-2 font-sans text-sm font-semibold text-burgundy-600 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          {t("export:back")}
        </Link>
      )}

      <header className="mb-8 space-y-3">
        <Typography variant="micro" className="text-burgundy-600">
          {t("export:eyebrow")}
        </Typography>
        <Typography variant="h1" as="h1">
          {t("export:title")}
        </Typography>
        <Typography variant="bodyLg" className="max-w-2xl">
          {t("export:subtitle")}
        </Typography>
        <p className="font-sans text-sm font-semibold text-forest-700">{t("export:privacy")}</p>
      </header>

      {center.loadState === "loading" && <LoadingIndicator label={t("common:status.loading")} />}
      {center.loadState === "error" && (
        <ErrorState
          title={t("export:errors.loadFailed")}
          description={t("export:errors.generic")}
        />
      )}

      {center.loadState === "ready" && total === 0 && (
        <EmptyState
          title={t("export:empty.title")}
          description={t("export:empty.body")}
          action={
            <Link to="/photobooth">
              <Button leftIcon={<Camera className="h-4 w-4" aria-hidden="true" />}>
                {t("export:empty.photobooth")}
              </Button>
            </Link>
          }
        />
      )}

      {center.loadState === "ready" && total > 0 && (
        <div className="space-y-12">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <section aria-labelledby="sources-heading" className="min-w-0">
              <h2
                id="sources-heading"
                className="mb-4 font-display text-2xl font-semibold text-brown-900"
              >
                {t("export:sources.heading")}
              </h2>
              <SourcePicker
                tab={center.tab}
                onTab={center.setTab}
                byTab={center.byTab}
                selected={center.selected}
                onToggle={center.toggle}
                onSelectAll={center.selectAll}
                onClear={center.clearSelection}
                hasMorePhotos={center.hasMorePhotos}
                onLoadMore={() => void center.loadMorePhotos()}
              />
            </section>

            <div className="min-w-0 space-y-8 lg:sticky lg:top-24 lg:self-start">
              <section aria-labelledby="settings-heading">
                <h2
                  id="settings-heading"
                  className="mb-4 font-display text-2xl font-semibold text-brown-900"
                >
                  {t("export:settings.heading")}
                </h2>
                <SettingsPanel
                  settings={center.settings}
                  support={center.support}
                  sizeEdge={center.sizeEdge}
                  onChange={center.updateSettings}
                  disabled={running}
                />
              </section>

              <section aria-labelledby="preview-heading">
                <h2
                  id="preview-heading"
                  className="mb-4 font-display text-2xl font-semibold text-brown-900"
                >
                  {t("export:preview.heading")}
                </h2>
                <PreviewPanel
                  title={center.previewItem?.title ?? null}
                  state={center.previewState}
                  blob={center.previewBlob}
                  formatLabel={center.formatLabel(center.settings.format)}
                  maxEdge={center.sizeEdge(center.settings.size)}
                />
              </section>

              <div className="space-y-2">
                <p role="status" className="font-sans text-sm font-semibold text-brown-900">
                  {t("export:sources.selected", { count: center.selectedItems.length })}
                </p>
                <Button
                  className="w-full"
                  disabled={!canStart}
                  isLoading={running}
                  leftIcon={<Download className="h-4 w-4" aria-hidden="true" />}
                  onClick={() => void center.start()}
                  data-testid="export-start"
                >
                  {running
                    ? t("export:actions.exporting")
                    : t("export:actions.export", { count: center.selectedItems.length })}
                </Button>
              </div>
            </div>
          </div>

          {center.message && (
            <p
              role={center.message.tone === "error" ? "alert" : "status"}
              className={`rounded-md border px-3 py-2 text-sm ${
                center.message.tone === "error"
                  ? "border-semantic-error text-semantic-error"
                  : "border-forest-700/40 text-forest-700"
              }`}
            >
              {center.message.text}
            </p>
          )}

          {showResults && (
            <ResultsPanel
              entries={center.entries}
              phase={center.phase}
              canShare={center.shareSupport.files}
              onCancel={center.cancel}
              onRetry={() => void center.retryFailed()}
              onDownload={center.download}
              onDownloadAll={() => void center.downloadAll()}
              onShare={(list) => void center.share(list)}
              onReset={center.reset}
            />
          )}

          <HistoryPanel />
        </div>
      )}
    </Container>
  );
}
