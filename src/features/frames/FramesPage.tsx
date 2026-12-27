import { useCallback, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Typography } from "@/components/ui/Typography";
import { useStorageRepository } from "@/app/storageContext";
import type { FrameOrientation, FrameRecord, FrameThemeId } from "@/domain/models/creative";
import { ArtPreview } from "@/features/shared/artwork/ArtPreview";
import { DEFAULT_TRANSFORM } from "@/features/shared/artwork/draw";
import { OptionGroup } from "@/features/shared/artwork/OptionGroup";
import { SavedWorks } from "@/features/shared/artwork/SavedWorks";
import { createFrame, frameStore } from "@/features/shared/artwork/workService";
import type { Ctx2D } from "@/features/shared/canvas/canvasKit";
import { fieldClass } from "@/features/shared/ui/fieldStyles";
import { foldText } from "@/features/memories/services/memoryQuery";
import {
  FRAME_CATEGORIES,
  FRAME_DESIGNS,
  FRAME_ORIENTATIONS,
  FRAME_SIZE,
  type FrameCategory,
  type FrameDesign,
} from "./frames";
import { drawFrame } from "./render";

function FrameCard({
  design,
  orientation,
  selected,
  onSelect,
}: {
  design: FrameDesign;
  orientation: FrameOrientation;
  selected: boolean;
  onSelect: () => void;
}) {
  const { t } = useTranslation("frames");
  const name = t(`designs.${design.id}.name`);
  const draw = useCallback(
    (ctx: Ctx2D, width: number, height: number) => {
      const sample: FrameRecord = {
        id: "preview",
        title: "",
        frameId: design.id,
        orientation,
        photoId: null,
        photoTransform: DEFAULT_TRANSFORM,
        caption: name,
        createdAt: 0,
        updatedAt: 0,
      };
      drawFrame(ctx, sample, null, width, height);
    },
    [design.id, orientation, name],
  );
  return (
    <li className="min-w-0">
      <button
        type="button"
        data-testid="frame-card"
        aria-pressed={selected}
        aria-label={t("select", { name })}
        onClick={onSelect}
        className={`flex h-full w-full flex-col rounded-sm bg-cream-50 p-3 text-left shadow-polaroid ${selected ? "ring-2 ring-burgundy-600" : ""}`}
      >
        <span className="flex aspect-square min-w-0 items-center justify-center overflow-hidden bg-cream-200 p-3">
          <ArtPreview
            {...FRAME_SIZE[orientation]}
            draw={draw}
            label={name}
            className="h-full w-full object-contain"
          />
        </span>
        <span className="mt-3 font-display text-lg font-semibold text-brown-900">{name}</span>
        <span className="text-sm text-brown-600">{t(`designs.${design.id}.description`)}</span>
      </button>
    </li>
  );
}

export default function FramesPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const repo = useStorageRepository();
  const [params] = useSearchParams();
  const photoId = params.get("photoId");
  const [category, setCategory] = useState<FrameCategory | "all">("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<FrameThemeId>("classic");
  const [orientation, setOrientation] = useState<FrameOrientation>("portrait");
  const [failed, setFailed] = useState(false);
  const store = useMemo(() => frameStore(repo), [repo]);

  const visible = FRAME_DESIGNS.filter(
    (design) =>
      (category === "all" || design.category === category) &&
      foldText(t(`frames:designs.${design.id}.name`)).includes(foldText(query)),
  );
  const current = visible.find((d) => d.id === selected) ?? visible[0];

  const use = async () => {
    if (!current) return;
    try {
      const record = await createFrame(repo, { frameId: current.id, orientation, photoId });
      navigate(`/frames/${record.id}`);
    } catch {
      setFailed(true);
    }
  };

  return (
    <Container className="space-y-10 py-10 md:py-14">
      <header className="space-y-3">
        <Typography variant="micro" className="text-burgundy-600">
          {t("frames:eyebrow")}
        </Typography>
        <Typography variant="h1" as="h1">
          {t("frames:title")}
        </Typography>
        <Typography variant="bodyLg" className="max-w-2xl">
          {t("frames:subtitle")}
        </Typography>
      </header>

      <section aria-label={t("frames:categoryLabel")} className="space-y-4">
        <div className="flex flex-wrap items-end gap-4">
          <OptionGroup
            legend={t("frames:categoryLabel")}
            value={category}
            onChange={setCategory}
            options={(["all", ...FRAME_CATEGORIES] as const).map((v) => ({
              value: v,
              label: t(`frames:categories.${v}`),
            }))}
          />
          <OptionGroup
            legend={t("artwork:orientation.heading")}
            value={orientation}
            onChange={setOrientation}
            options={FRAME_ORIENTATIONS.map((v) => ({
              value: v,
              label: t(`artwork:orientation.${v}`),
            }))}
          />
          <label className="block min-w-[200px] flex-1 text-sm font-semibold text-brown-900">
            {t("frames:search")}
            <input
              type="search"
              value={query}
              placeholder={t("frames:searchPlaceholder")}
              onChange={(event) => setQuery(event.target.value)}
              className={`${fieldClass} mt-2`}
            />
          </label>
        </div>

        {visible.length === 0 ? (
          <p className="rounded-md bg-cream-200 px-4 py-8 text-center text-sm text-brown-600">
            {t("frames:noMatch")}
          </p>
        ) : (
          <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((design) => (
              <FrameCard
                key={design.id}
                design={design}
                orientation={orientation}
                selected={current?.id === design.id}
                onSelect={() => setSelected(design.id)}
              />
            ))}
          </ul>
        )}

        {current && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-gold-400/40 bg-cream-50 p-4">
            <p role="status" className="font-semibold text-brown-900">
              {t("frames:selected", { name: t(`frames:designs.${current.id}.name`) })}
            </p>
            <Button onClick={() => void use()}>{t("frames:use")}</Button>
          </div>
        )}
        {failed && (
          <p role="alert" className="text-sm text-semantic-error">
            {t("artwork:works.error")}
          </p>
        )}
      </section>

      <SavedWorks
        store={store}
        heading={t("frames:mine")}
        emptyText={t("frames:empty")}
        basePath="/frames"
        exportKind="frame"
      />
    </Container>
  );
}
