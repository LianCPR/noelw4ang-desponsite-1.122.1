import { Globe } from "lucide-react";
import { useTranslation } from "react-i18next";
import type { SupportedLanguage } from "@/app/config/appConfig";
import { syncHtmlLang } from "@/i18n";
import { usePreferencesStore } from "@/stores/preferencesStore";

export function LanguageSwitcher() {
  const { i18n, t } = useTranslation("common");
  const currentLang = (i18n.language === "vi" ? "vi" : "en") as SupportedLanguage;
  const setLanguage = usePreferencesStore((s) => s.setLanguage);

  const handleSelect = (lang: SupportedLanguage) => {
    if (lang === currentLang) return;
    void i18n.changeLanguage(lang);
    syncHtmlLang(lang);
    setLanguage(lang, true);
  };

  return (
    <div
      role="group"
      aria-label={t("language.label")}
      className="inline-flex items-center gap-1 rounded-pill border border-brown-300 bg-cream-50 p-1"
    >
      <Globe className="ml-1.5 h-3.5 w-3.5 text-brown-600" aria-hidden="true" />
      {(["en", "vi"] as const).map((lang) => {
        const isActive = currentLang === lang;
        return (
          <button
            key={lang}
            type="button"
            aria-pressed={isActive}
            aria-label={t("language.switchTo", { lang: t(`language.${lang}`) })}
            onClick={() => handleSelect(lang)}
            className={`min-h-[32px] rounded-pill px-2.5 text-xs font-semibold uppercase tracking-wider transition-colors ${
              isActive
                ? "bg-burgundy-600 text-cream-50"
                : "text-brown-600 hover:bg-cream-200 hover:text-brown-900"
            }`}
          >
            {lang}
          </button>
        );
      })}
    </div>
  );
}
