import { useMemo } from "react";
import { useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/Button";
import { useStorageRepository } from "@/app/storageContext";
import type { PostcardRecord } from "@/domain/models/creative";
import { EditorShell } from "@/features/shared/artwork/EditorShell";
import { OptionGroup } from "@/features/shared/artwork/OptionGroup";
import { PhotoControls } from "@/features/shared/artwork/PhotoControls";
import { useWorkEditor, type WorkRendering } from "@/features/shared/artwork/useWorkEditor";
import { postcardStore } from "@/features/shared/artwork/workService";
import { fieldClass, labelClass } from "@/features/shared/ui/fieldStyles";
import { drawPostcard, preparePostcardFonts } from "./render";
import {
  POSTCARD_LIMITS,
  PRESET_WISHES,
  STICKER_ANCHORS,
  POSTCARD_SIZE,
  POSTCARD_TEMPLATES,
  TEXT_COLORS,
  getTemplate,
  type TextColorId,
} from "./templates";

const STICKERS = ["star", "snowflake", "holly", "ornament"] as const;

const RENDERING: WorkRendering<PostcardRecord> = {
  size: (record) => POSTCARD_SIZE[record.orientation],
  draw: (ctx, record, image, width, height) =>
    drawPostcard(ctx, record, image, width, height).overflow,
  fonts: preparePostcardFonts,
};

export default function PostcardEditorPage() {
  const { postcardId = "" } = useParams();
  const { t } = useTranslation();
  const repo = useStorageRepository();
  const store = useMemo(() => postcardStore(repo), [repo]);
  const editor = useWorkEditor(store, postcardId, RENDERING);
  const { record, edit } = editor;
  const template = record ? getTemplate(record.templateId) : POSTCARD_TEMPLATES[0]!;

  return (
    <EditorShell
      loadState={editor.loadState}
      basePath="/postcards"
      exportKind="postcard"
      id={postcardId}
      heading={record?.title.trim() || t(`postcards:templates.${template.id}.name`)}
      status={editor.status}
      canvasRef={editor.canvasRef}
      previewLabel={t("postcards:editor.preview")}
      overflow={editor.overflow}
      fontsReady={editor.fontsReady}
      onRetrySave={editor.flush}
      onDelete={async () => {
        editor.forget();
        await editor.flush();
        await store.remove(postcardId);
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
              maxLength={POSTCARD_LIMITS.title}
              onChange={(event) => edit({ title: event.target.value })}
              className={fieldClass}
            />
          </div>
          <OptionGroup
            legend={t("postcards:editor.template")}
            value={record.templateId}
            onChange={(templateId) => edit({ templateId, backgroundId: undefined })}
            options={POSTCARD_TEMPLATES.map((item) => ({
              value: item.id,
              label: t(`postcards:templates.${item.id}.name`),
            }))}
          />
          <OptionGroup
            legend={t("postcards:editor.background")}
            value={record.backgroundId ?? template.backgrounds[0].id}
            onChange={(backgroundId) => edit({ backgroundId })}
            options={template.backgrounds.map((b) => ({
              value: b.id,
              label: t(`postcards:backgrounds.${b.id}`),
            }))}
          />
          <OptionGroup
            legend={t("artwork:orientation.heading")}
            value={record.orientation}
            onChange={(orientation) => edit({ orientation })}
            options={[
              { value: "portrait", label: t("artwork:orientation.portrait") },
              { value: "landscape", label: t("artwork:orientation.landscape") },
            ]}
          />
          <PhotoControls
            photoId={record.photoId}
            missing={editor.imageState.missing}
            transform={record.photoTransform}
            onPhoto={(photoId) => edit({ photoId })}
            onTransform={(photoTransform) => edit({ photoTransform })}
          />
          <fieldset className="space-y-3">
            <legend className="mb-2 font-display text-lg font-semibold text-brown-900">
              {t("postcards:editor.text")}
            </legend>
            {(["greeting", "to", "message", "from"] as const).map((field) => (
              <div key={field}>
                <label htmlFor={`field-${field}`} className={labelClass}>
                  {t(`postcards:editor.${field}`)}
                </label>
                {field === "message" ? (
                  <textarea
                    id={`field-${field}`}
                    rows={4}
                    value={record.message}
                    maxLength={POSTCARD_LIMITS.message}
                    onChange={(event) => edit({ message: event.target.value })}
                    className={fieldClass}
                  />
                ) : (
                  <input
                    id={`field-${field}`}
                    value={record[field] ?? ""}
                    maxLength={POSTCARD_LIMITS[field]}
                    onChange={(event) =>
                      edit({ [field]: event.target.value } as Partial<PostcardRecord>)
                    }
                    className={fieldClass}
                  />
                )}
              </div>
            ))}
          </fieldset>
          <div>
            <label htmlFor="preset-wish" className={labelClass}>
              {t("postcards:editor.preset")}
            </label>
            <select
              id="preset-wish"
              value=""
              onChange={(event) => {
                if (event.target.value)
                  edit({ message: t(`postcards:presets.${event.target.value}`) });
              }}
              className={fieldClass}
            >
              <option value="">{t("postcards:editor.presetPlaceholder")}</option>
              {PRESET_WISHES.map((id) => (
                <option key={id} value={id}>
                  {t(`postcards:presets.${id}`)}
                </option>
              ))}
            </select>
          </div>
          <fieldset className="min-w-0">
            <legend className="mb-2 text-sm font-semibold text-brown-900">
              {t("postcards:editor.stickers")}
            </legend>
            <div className="flex flex-wrap gap-2">
              {STICKERS.map((kind) => (
                <Button
                  key={kind}
                  variant="tertiary"
                  disabled={record.decorations.length >= STICKER_ANCHORS[record.orientation].length}
                  onClick={() => {
                    const used = new Set(record.decorations.map((d) => d.anchor));
                    const anchor = [0, 1, 2].find((i) => !used.has(i));
                    if (anchor !== undefined) {
                      edit({
                        decorations: [
                          ...record.decorations,
                          { id: crypto.randomUUID(), kind, anchor },
                        ],
                      });
                    }
                  }}
                >
                  {t("postcards:editor.addSticker", { name: t(`scrapbook:decorations.${kind}`) })}
                </Button>
              ))}
              {record.decorations.map((sticker) => (
                <Button
                  key={sticker.id}
                  variant="tertiary"
                  onClick={() =>
                    edit({ decorations: record.decorations.filter((d) => d.id !== sticker.id) })
                  }
                >
                  {t("postcards:editor.removeSticker", {
                    name: t(`scrapbook:decorations.${sticker.kind}`),
                  })}
                </Button>
              ))}
            </div>
          </fieldset>
          <OptionGroup
            legend={t("postcards:editor.align")}
            value={record.textAlign}
            onChange={(textAlign) => edit({ textAlign })}
            options={(["left", "center", "right"] as const).map((v) => ({
              value: v,
              label: t(`postcards:editor.${v}`),
            }))}
          />
          <OptionGroup
            legend={t("postcards:editor.font")}
            value={record.fontId}
            onChange={(fontId) => edit({ fontId })}
            options={(["display", "sans", "script"] as const).map((v) => ({
              value: v,
              label: t(`postcards:editor.${v}`),
            }))}
          />
          <OptionGroup
            legend={t("postcards:editor.color")}
            value={record.textColorId ?? "default"}
            onChange={(value) => edit({ textColorId: value === "default" ? null : value })}
            options={[
              { value: "default", label: t("postcards:editor.colorDefault") },
              ...(Object.keys(TEXT_COLORS) as TextColorId[]).map((id) => ({
                value: id as string,
                label: t(`postcards:colors.${id}`),
                swatch: TEXT_COLORS[id],
              })),
            ]}
          />
          <OptionGroup
            legend={t("postcards:editor.ornaments")}
            value={record.ornamentsHidden ? "off" : "on"}
            onChange={(value) => edit({ ornamentsHidden: value === "off" })}
            options={[
              { value: "on", label: t("postcards:editor.on") },
              { value: "off", label: t("postcards:editor.off") },
            ]}
          />
        </>
      )}
    </EditorShell>
  );
}
