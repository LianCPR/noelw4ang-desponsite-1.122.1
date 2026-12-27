import { useTranslation } from "react-i18next";
import { useObjectUrl } from "@/hooks/useObjectUrl";

export interface PreviewPanelProps {
  title: string | null;
  state: "idle" | "loading" | "ready" | "failed";
  blob: Blob | null;
  formatLabel: string;
  maxEdge: number;
}

export function PreviewPanel({ title, state, blob, formatLabel, maxEdge }: PreviewPanelProps) {
  const { t } = useTranslation("export");
  const url = useObjectUrl(blob);

  return (
    <div>
      <div className="rounded-sm bg-cream-50 p-3 shadow-polaroid">
        <div
          data-testid="export-preview"
          className="flex min-h-[220px] items-center justify-center overflow-hidden bg-cream-200 p-2"
        >
          {state === "ready" && url ? (
            <img
              src={url}
              alt={t("preview.alt", { title: title ?? "" })}
              className="max-h-[360px] w-auto max-w-full object-contain"
            />
          ) : (
            <p role="status" className="px-4 text-center font-sans text-sm text-brown-600">
              {state === "loading"
                ? t("preview.loading")
                : state === "failed"
                  ? t("preview.failed")
                  : t("preview.none")}
            </p>
          )}
        </div>
      </div>
      {state !== "idle" && (
        <p className="mt-2 font-sans text-xs text-brown-600">
          {t("preview.note")} {t("preview.output", { format: formatLabel, px: maxEdge })}
        </p>
      )}
    </div>
  );
}
