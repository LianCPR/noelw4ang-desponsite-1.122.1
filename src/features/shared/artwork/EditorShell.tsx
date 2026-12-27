import { useState, type ReactNode, type RefObject } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Download, Trash2 } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingIndicator } from "@/components/ui/LoadingIndicator";
import { ConfirmDialog } from "@/features/shared/ui/ConfirmDialog";
import type { AutosaveStatus } from "@/features/shared/hooks/useAutosave";

export interface EditorShellProps {
  loadState: "loading" | "ready" | "missing" | "error";
  basePath: string;
  exportKind: "postcard" | "frame";
  id: string;
  heading: string;
  status: AutosaveStatus;
  canvasRef: RefObject<HTMLCanvasElement>;
  previewLabel: string;
  overflow: string[];
  fontsReady: boolean;
  onRetrySave: () => Promise<void>;
  onDelete: () => Promise<void>;
  children: ReactNode;
}

export function EditorShell(props: EditorShellProps) {
  const { t } = useTranslation("artwork");
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);

  const back = (
    <Link
      to={props.basePath}
      className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-burgundy-600 hover:underline"
    >
      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
      {t("editor.back")}
    </Link>
  );

  if (props.loadState === "loading") {
    return (
      <Container className="py-16">
        <LoadingIndicator label={t("works.loading")} />
      </Container>
    );
  }
  if (props.loadState !== "ready") {
    return (
      <Container className="py-12">
        <EmptyState
          title={t("editor.missingTitle")}
          description={t("editor.missingBody")}
          action={back}
        />
      </Container>
    );
  }

  return (
    <Container className="py-8 md:py-10">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        {back}
        <div className="flex flex-wrap items-center gap-3">
          <p
            role="status"
            data-testid="editor-status"
            data-status={props.status}
            className="text-sm text-brown-600"
          >
            {t(`editor.status.${props.status}`)}
          </p>
          {props.status === "error" && (
            <Button variant="tertiary" onClick={() => void props.onRetrySave()}>
              {t("editor.retry")}
            </Button>
          )}
          <Button
            variant="tertiary"
            leftIcon={<Download className="h-4 w-4" aria-hidden="true" />}
            onClick={() => {
              // Make sure the latest edit is stored before the Export Center reads it.
              void props
                .onRetrySave()
                .then(() =>
                  navigate(
                    `/export?kind=${props.exportKind}&id=${encodeURIComponent(props.id)}&from=${encodeURIComponent(`${props.basePath}/${props.id}`)}`,
                  ),
                );
            }}
          >
            {t("works.export")}
          </Button>
        </div>
      </div>

      <h1 className="mb-6 font-display text-3xl font-semibold text-brown-900">{props.heading}</h1>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section
          aria-label={props.previewLabel}
          className="min-w-0 lg:sticky lg:top-24 lg:self-start"
        >
          <div className="flex justify-center rounded-md border border-gold-400/40 bg-cream-50 p-3 shadow-noel-md">
            <canvas
              ref={props.canvasRef}
              role="img"
              aria-label={props.previewLabel}
              data-testid="work-canvas"
              className="block h-auto max-h-[70vh] w-auto max-w-full"
            />
          </div>
          {props.overflow.length > 0 && (
            <p role="alert" className="mt-2 text-sm font-semibold text-semantic-error">
              {t("editor.overflow")}
            </p>
          )}
          {!props.fontsReady && (
            <p className="mt-2 text-xs text-brown-600">{t("editor.fontsFallback")}</p>
          )}
        </section>

        <div className="min-w-0 space-y-6">
          {props.children}
          <div className="border-t border-brown-300/40 pt-4">
            <Button
              variant="tertiary"
              className="text-semantic-error"
              leftIcon={<Trash2 className="h-4 w-4" aria-hidden="true" />}
              onClick={() => setConfirming(true)}
            >
              {t("works.delete")}
            </Button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirming}
        title={t("works.deleteTitle")}
        message={t("works.deleteBody", { title: props.heading })}
        confirmLabel={t("works.delete")}
        cancelLabel={t("works.cancel")}
        onCancel={() => setConfirming(false)}
        onConfirm={() => {
          setConfirming(false);
          void props.onDelete().then(() => navigate(props.basePath));
        }}
      />
    </Container>
  );
}
