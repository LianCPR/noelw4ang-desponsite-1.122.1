import { useTranslation } from "react-i18next";
import { PHOTOBOOTH_LAYOUT_LIST } from "../domain/photobooth.layouts";
import type { PhotoboothLayoutId } from "../domain/photobooth.types";

export interface LayoutSelectorProps {
  selected: PhotoboothLayoutId;
  onSelect: (layout: PhotoboothLayoutId) => void;
  disabled?: boolean;
  disabledReason?: string;
}

export function LayoutSelector({
  selected,
  onSelect,
  disabled = false,
  disabledReason,
}: LayoutSelectorProps) {
  const { t } = useTranslation("photobooth");

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-lg font-semibold text-brown-900">{t("layouts.label")}</h2>
      </div>
      <div
        role="group"
        aria-label={t("a11y.layoutSelector")}
        className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-1"
      >
        {PHOTOBOOTH_LAYOUT_LIST.map((spec) => {
          const isSelected = selected === spec.id;
          const countLabel =
            spec.photoCount === 1
              ? t("layouts.photoCountSingle")
              : t("layouts.photoCount", { count: spec.photoCount });
          return (
            <button
              key={spec.id}
              type="button"
              aria-pressed={isSelected}
              disabled={disabled}
              title={disabled ? disabledReason : undefined}
              onClick={() => onSelect(spec.id)}
              className={`flex min-h-[52px] flex-col items-start justify-center rounded-md border px-3 py-2 text-left transition-colors focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-45 ${
                isSelected
                  ? "border-burgundy-600 bg-gold-100 text-burgundy-600"
                  : "border-brown-300 bg-cream-50 text-brown-900 hover:bg-cream-200"
              }`}
            >
              <span className="text-sm font-semibold">{t(`layouts.${spec.id}`)}</span>
              <span className="text-[11px] text-brown-600">{countLabel}</span>
            </button>
          );
        })}
      </div>
      {disabled && disabledReason && <p className="text-xs text-brown-600">{disabledReason}</p>}
    </div>
  );
}
