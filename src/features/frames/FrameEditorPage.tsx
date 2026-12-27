import { useMemo } from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useStorageRepository } from "@/app/storageContext";
import type { FrameRecord } from "@/domain/models/creative";
import { EditorShell } from "@/features/shared/artwork/EditorShell";
import { OptionGroup } from "@/features/shared/artwork/OptionGroup";
import { PhotoControls } from "@/features/shared/artwork/PhotoControls";
import { useWorkEditor, type WorkRendering } from "@/features/shared/artwork/useWorkEditor";
import { frameStore } from "@/features/shared/artwork/workService";
import { fieldClass, labelClass } from "@/features/shared/ui/fieldStyles";
import { FRAME_DESIGNS, FRAME_LIMITS, FRAME_ORIENTATIONS, FRAME_SIZE } from "./frames";
import { drawFrame, prepareFrameFonts } from "./render";

const RENDERING: WorkRendering<FrameRecord> = {
  size: (record) => FRAME_SIZE[record.orientation],
  draw: (ctx, record, image, width, height) =>
    drawFrame(ctx, record, image, width, height) ? [] : ["caption"],
  fonts: prepareFrameFonts,
};

export default function FrameEditorPage() {
  const { frameId = "" } = useParams();
  const { t } = useTranslation();
  const repo = useStorageRepository();
  const store = useMemo(() => frameStore(repo), [repo]);
  const editor = useWorkEditor(store, frameId, RENDERING);
  const { record, edit } = editor;

  return (
    <EditorShell
      loadState={editor.loadState}
      basePath="/frames"
      exportKind="frame"
      id={frameId}
      heading={record?.title.trim() || t(`frames:designs.${record?.frameId ?? "classic"}.name`)}
      status={editor.status}
      canvasRef={editor.canvasRef}
      previewLabel={t("frames:editor.preview")}
      overflow={editor.overflow}
      fontsReady={editor.fontsReady}
      onRetrySave={editor.flush}
      onDelete={async () => {
        editor.forget();
        await editor.flush();
        await store.remove(frameId);
      }}
    >
      {record && (
        <>
          <div>
            <label htmlFor="work-title" className={labelClass}>
              {t("artwork:editor.titleLabel")}
            </label>
            <input
              id="work-title"
              value={record.title}
              maxLength={FRAME_LIMITS.title}
              onChange={(event) => edit({ title: event.target.value })}
              className={fieldClass}
            />
          </div>
          <OptionGroup
            legend={t("frames:editor.frame")}
            value={record.frameId}
            onChange={(id) => edit({ frameId: id })}
            options={FRAME_DESIGNS.map((d) => ({
              value: d.id,
              label: t(`frames:designs.${d.id}.name`),
            }))}
          />
          <OptionGroup
            legend={t("artwork:orientation.heading")}
            value={record.orientation}
            onChange={(orientation) => edit({ orientation })}
            options={FRAME_ORIENTATIONS.map((v) => ({
              value: v,
              label: t(`artwork:orientation.${v}`),
            }))}
          />
          <PhotoControls
            photoId={record.photoId}
            missing={editor.imageState.missing}
            transform={record.photoTransform}
            onPhoto={(photoId) => edit({ photoId })}
            onTransform={(photoTransform) => edit({ photoTransform })}
          />
          <div>
            <label htmlFor="caption" className={labelClass}>
              {t("frames:editor.caption")}
            </label>
            <input
              id="caption"
              value={record.caption}
              maxLength={FRAME_LIMITS.caption}
              placeholder={t("frames:editor.captionPlaceholder")}
              onChange={(event) => edit({ caption: event.target.value })}
              className={fieldClass}
            />
          </div>
        </>
      )}
    </EditorShell>
  );
}
