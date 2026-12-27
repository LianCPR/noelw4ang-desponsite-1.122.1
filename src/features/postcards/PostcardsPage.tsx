import { useCallback, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Typography } from "@/components/ui/Typography";
import { useStorageRepository } from "@/app/storageContext";
import type { PostcardOrientation, PostcardRecord } from "@/domain/models/creative";
import { ArtPreview } from "@/features/shared/artwork/ArtPreview";
import { DEFAULT_TRANSFORM } from "@/features/shared/artwork/draw";
import { OptionGroup } from "@/features/shared/artwork/OptionGroup";
import { SavedWorks } from "@/features/shared/artwork/SavedWorks";
import { createPostcard, postcardStore } from "@/features/shared/artwork/workService";
import type { Ctx2D } from "@/features/shared/canvas/canvasKit";
import { drawPostcard } from "./render";
import { POSTCARD_SIZE, POSTCARD_TEMPLATES, type PostcardTemplate } from "./templates";

function TemplateCard({
  template,
  orientation,
  onUse,
}: {
  template: PostcardTemplate;
  orientation: PostcardOrientation;
  onUse: () => void;
}) {
  const { t } = useTranslation("postcards");
  const name = t(`templates.${template.id}.name`);
  const greeting = t(`templates.${template.id}.greeting`);
  const draw = useCallback(
    (ctx: Ctx2D, width: number, height: number) => {
      const sample: PostcardRecord = {
        id: "preview",
        title: "",
        templateId: template.id,
        orientation,
        photoId: null,
        photoTransform: DEFAULT_TRANSFORM,
        greeting,
        to: "",
        message: "",
        from: "",
        textAlign: "center",
        fontId: "display",
        textColorId: null,
        decorations: [],
        createdAt: 0,
        updatedAt: 0,
      };
      drawPostcard(ctx, sample, null, width, height);
    },
    [template.id, orientation, greeting],
  );

  return (
    <li
      data-testid="template-card"
      className="flex min-w-0 flex-col rounded-sm bg-cream-50 p-3 shadow-polaroid"
    >
      <div className="flex aspect-square min-w-0 items-center justify-center overflow-hidden bg-cream-200 p-3">
        <ArtPreview
          {...POSTCARD_SIZE[orientation]}
          draw={draw}
          label={name}
          className="h-full w-full object-contain"
        />
      </div>
      <h3 className="mt-3 font-display text-lg font-semibold text-brown-900">{name}</h3>
      <p className="mb-3 text-sm text-brown-600">{t(`templates.${template.id}.description`)}</p>
      <Button
        className="mt-auto"
        variant="tertiary"
        aria-label={t("use", { name })}
        onClick={onUse}
      >
        {t("use", { name })}
      </Button>
    </li>
  );
}

export default function PostcardsPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const repo = useStorageRepository();
  const [params] = useSearchParams();
  const photoId = params.get("photoId");
  const [orientation, setOrientation] = useState<PostcardOrientation>("portrait");
  const [failed, setFailed] = useState(false);
  const store = useMemo(() => postcardStore(repo), [repo]);

  const use = async (template: PostcardTemplate) => {
    try {
      const record = await createPostcard(repo, { templateId: template.id, orientation, photoId });
      navigate(`/postcards/${record.id}`);
    } catch {
      setFailed(true);
    }
  };

  return (
    <Container className="space-y-12 py-10 md:py-14">
      <header className="space-y-3">
        <Typography variant="micro" className="text-burgundy-600">
          {t("postcards:eyebrow")}
        </Typography>
        <Typography variant="h1" as="h1">
          {t("postcards:title")}
        </Typography>
        <Typography variant="bodyLg" className="max-w-2xl">
          {t("postcards:subtitle")}
        </Typography>
        {photoId && (
          <p className="text-sm font-semibold text-forest-700">{t("postcards:photoWaiting")}</p>
        )}
      </header>

      <section aria-labelledby="templates-heading" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="templates-heading" className="font-display text-2xl font-semibold text-brown-900">
            {t("postcards:templatesHeading")}
          </h2>
          <OptionGroup
            legend={t("artwork:orientation.heading")}
            value={orientation}
            onChange={setOrientation}
            options={[
              { value: "portrait", label: t("artwork:orientation.portrait") },
              { value: "landscape", label: t("artwork:orientation.landscape") },
            ]}
          />
        </div>
        {failed && (
          <p role="alert" className="text-sm text-semantic-error">
            {t("artwork:works.error")}
          </p>
        )}
        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {POSTCARD_TEMPLATES.map((template) => (
            <TemplateCard
              key={template.id}
              template={template}
              orientation={orientation}
              onUse={() => void use(template)}
            />
          ))}
        </ul>
      </section>

      <SavedWorks
        store={store}
        heading={t("postcards:mine")}
        emptyText={t("postcards:empty")}
        basePath="/postcards"
        exportKind="postcard"
      />
    </Container>
  );
}
