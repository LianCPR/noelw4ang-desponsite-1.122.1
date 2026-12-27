import { useState } from "react";
import { ImagePlus, RotateCcw, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/Button";
import type { PostcardPhotoTransform } from "@/domain/models/creative";
import { usePhotoThumbnails } from "@/features/shared/photoLibrary/usePhotoThumbnails";
import { BlobImage } from "@/features/shared/ui/BlobImage";
import { PhotoPickerDialog } from "@/features/shared/ui/PhotoPickerDialog";
import { DEFAULT_TRANSFORM } from "./draw";

export interface PhotoControlsProps {
  photoId: string | null;
  missing: boolean;
  transform: PostcardPhotoTransform;
  onPhoto: (photoId: string | null) => void;
  onTransform: (transform: PostcardPhotoTransform) => void;
}

/** Choose, replace or remove the photo and adjust how it sits in its window. */
export function PhotoControls({
  photoId,
  missing,
  transform,
  onPhoto,
  onTransform,
}: PhotoControlsProps) {
  const { t } = useTranslation("artwork");
  const [picking, setPicking] = useState(false);
  const thumbs = usePhotoThumbnails(photoId ? [photoId] : []);

  const sliders = [
    { key: "zoom", label: t("photo.zoom"), min: 100, max: 300 },
    { key: "offsetX", label: t("photo.horizontal"), min: -100, max: 100 },
    { key: "offsetY", label: t("photo.vertical"), min: -100, max: 100 },
  ] as const;

  return (
    <fieldset className="space-y-3">
      <legend className="mb-2 font-display text-lg font-semibold text-brown-900">
        {t("photo.heading")}
      </legend>
      <div className="flex flex-wrap items-center gap-3">
        {photoId && thumbs[photoId] && (
          <BlobImage
            blob={thumbs[photoId]}
            alt={t("photo.current")}
            className="h-16 w-16 rounded-md object-cover"
          />
        )}
        <Button
          variant="tertiary"
          leftIcon={<ImagePlus className="h-4 w-4" aria-hidden="true" />}
          onClick={() => setPicking(true)}
        >
          {photoId ? t("photo.replace") : t("photo.choose")}
        </Button>
        {photoId && (
          <Button
            variant="tertiary"
            leftIcon={<X className="h-4 w-4" aria-hidden="true" />}
            onClick={() => onPhoto(null)}
          >
            {t("photo.remove")}
          </Button>
        )}
      </div>
      {missing && (
        <p role="alert" className="text-sm text-semantic-error">
          {t("photo.missing")}
        </p>
      )}
      {photoId && !missing && (
        <div className="space-y-1">
          {sliders.map((slider) => (
            <label key={slider.key} className="block font-sans text-sm text-brown-900">
              {slider.label}
              <input
                type="range"
                min={slider.min}
                max={slider.max}
                value={Math.round(transform[slider.key] * 100)}
                onChange={(event) =>
                  onTransform({ ...transform, [slider.key]: Number(event.target.value) / 100 })
                }
                className="h-11 w-full accent-burgundy-600"
              />
            </label>
          ))}
          <Button
            variant="tertiary"
            leftIcon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
            onClick={() => onTransform({ ...DEFAULT_TRANSFORM })}
          >
            {t("photo.reset")}
          </Button>
        </div>
      )}
      <PhotoPickerDialog
        open={picking}
        multiple={false}
        onClose={() => setPicking(false)}
        onConfirm={(ids) => {
          if (ids[0]) {
            onPhoto(ids[0]);
            onTransform({ ...DEFAULT_TRANSFORM });
          }
        }}
      />
    </fieldset>
  );
}
