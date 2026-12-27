import { useTranslation } from "react-i18next";
import {
  EXPORT_FORMATS,
  EXPORT_FORMAT_SPECS,
  EXPORT_QUALITY_MAX,
  EXPORT_QUALITY_MIN,
  EXPORT_SIZE_PRESETS,
  type ExportSettings,
} from "../domain/export.types";
import type { FormatSupport } from "../services/formats";
import { fieldClass } from "@/features/shared/ui/fieldStyles";

export interface SettingsPanelProps {
  settings: ExportSettings;
  support: FormatSupport | null;
  sizeEdge: (size: ExportSettings["size"]) => number;
  onChange: (patch: Partial<ExportSettings>) => void;
  disabled?: boolean;
}

export function SettingsPanel({
  settings,
  support,
  sizeEdge,
  onChange,
  disabled = false,
}: SettingsPanelProps) {
  const { t } = useTranslation("export");
  const lossy = EXPORT_FORMAT_SPECS[settings.format].lossy;

  return (
    <div className="space-y-6">
      <fieldset disabled={disabled}>
        <legend className="mb-2 font-display text-lg font-semibold text-brown-900">
          {t("settings.format.heading")}
        </legend>
        {support === null && (
          <p className="mb-2 font-sans text-xs text-brown-600">{t("settings.format.detecting")}</p>
        )}
        <div className="grid gap-2">
          {EXPORT_FORMATS.map((format) => {
            const supported = support?.[format] === true;
            const checked = settings.format === format;
            return (
              <label
                key={format}
                className={`flex min-h-[56px] items-start gap-3 rounded-md border px-3 py-2.5 transition-colors ${
                  checked ? "border-burgundy-600 bg-gold-100" : "border-brown-300 bg-cream-50"
                } ${supported ? "cursor-pointer hover:bg-cream-200" : "cursor-not-allowed opacity-60"}`}
              >
                <input
                  type="radio"
                  name="export-format"
                  value={format}
                  checked={checked}
                  disabled={!supported}
                  onChange={() => onChange({ format })}
                  className="mt-1 h-4 w-4 accent-burgundy-600"
                />
                <span className="block">
                  <span className="block font-sans text-sm font-semibold text-brown-900">
                    {t(`settings.format.${format}`)}
                  </span>
                  <span className="block font-sans text-xs text-brown-600">
                    {support !== null && !supported
                      ? t("settings.format.unsupported")
                      : t(`settings.format.${format}Hint`)}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div>
        <label
          htmlFor="export-quality"
          className="mb-1.5 flex items-baseline justify-between font-sans text-sm font-semibold text-brown-900"
        >
          <span>{t("settings.quality.label")}</span>
          <span aria-hidden="true" className="font-normal text-brown-600">
            {lossy
              ? t("settings.quality.value", { value: Math.round(settings.quality * 100) })
              : "—"}
          </span>
        </label>
        <input
          id="export-quality"
          type="range"
          min={Math.round(EXPORT_QUALITY_MIN * 100)}
          max={Math.round(EXPORT_QUALITY_MAX * 100)}
          step={1}
          value={Math.round(settings.quality * 100)}
          disabled={disabled || !lossy}
          aria-valuetext={
            lossy
              ? t("settings.quality.value", { value: Math.round(settings.quality * 100) })
              : undefined
          }
          onChange={(event) => onChange({ quality: Number(event.target.value) / 100 })}
          className="h-11 w-full accent-burgundy-600 disabled:opacity-40"
        />
        <p className="font-sans text-xs text-brown-600">{t("settings.quality.hint")}</p>
      </div>

      <div>
        <label
          htmlFor="export-size"
          className="mb-1.5 block font-sans text-sm font-semibold text-brown-900"
        >
          {t("settings.size.heading")}
        </label>
        <select
          id="export-size"
          value={settings.size}
          disabled={disabled}
          onChange={(event) => onChange({ size: event.target.value as ExportSettings["size"] })}
          className={fieldClass}
        >
          {EXPORT_SIZE_PRESETS.map((size) => (
            <option key={size} value={size}>
              {t(`settings.size.${size}`, { px: sizeEdge(size) })}
            </option>
          ))}
        </select>
        <p className="mt-1 font-sans text-xs text-brown-600">{t("settings.size.hint")}</p>
      </div>
    </div>
  );
}
