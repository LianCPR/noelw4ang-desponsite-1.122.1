import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { APP_CONFIG, type SupportedLanguage } from "@/app/config/appConfig";
import { usePreferencesStore } from "@/stores/preferencesStore";

import enCommon from "./locales/en/common.json";
import enNavigation from "./locales/en/navigation.json";
import enErrors from "./locales/en/errors.json";
import enHome from "./locales/en/home.json";
import enPhotobooth from "./locales/en/photobooth.json";
import enMemories from "./locales/en/memories.json";
import enScrapbook from "./locales/en/scrapbook.json";
import enExport from "./locales/en/export.json";
import enFrames from "./locales/en/frames.json";
import enPostcards from "./locales/en/postcards.json";
import enArtwork from "./locales/en/artwork.json";
import enLegal from "./locales/en/legal.json";

import viCommon from "./locales/vi/common.json";
import viNavigation from "./locales/vi/navigation.json";
import viErrors from "./locales/vi/errors.json";
import viHome from "./locales/vi/home.json";
import viPhotobooth from "./locales/vi/photobooth.json";
import viMemories from "./locales/vi/memories.json";
import viScrapbook from "./locales/vi/scrapbook.json";
import viExport from "./locales/vi/export.json";
import viFrames from "./locales/vi/frames.json";
import viPostcards from "./locales/vi/postcards.json";
import viArtwork from "./locales/vi/artwork.json";
import viLegal from "./locales/vi/legal.json";

export const resources = {
  en: {
    common: enCommon,
    navigation: enNavigation,
    errors: enErrors,
    home: enHome,
    photobooth: enPhotobooth,
    memories: enMemories,
    scrapbook: enScrapbook,
    export: enExport,
    frames: enFrames,
    postcards: enPostcards,
    artwork: enArtwork,
    legal: enLegal,
  },
  vi: {
    common: viCommon,
    navigation: viNavigation,
    errors: viErrors,
    home: viHome,
    photobooth: viPhotobooth,
    memories: viMemories,
    scrapbook: viScrapbook,
    export: viExport,
    frames: viFrames,
    postcards: viPostcards,
    artwork: viArtwork,
    legal: viLegal,
  },
} as const;

export function resolveInitialLanguage(): SupportedLanguage {
  const prefs = usePreferencesStore.getState();
  if (prefs.hasExplicitLanguageChoice) {
    return prefs.language;
  }

  if (APP_CONFIG.detectBrowserLanguage && typeof navigator !== "undefined") {
    const browserLang = navigator.language.toLowerCase();
    if (browserLang.startsWith("vi")) {
      return "vi";
    }
  }

  return APP_CONFIG.defaultLanguage;
}

export function syncHtmlLang(lang: SupportedLanguage): void {
  if (typeof document !== "undefined") {
    document.documentElement.lang = lang;
  }
}

export async function initI18n(): Promise<typeof i18n> {
  const initialLang = resolveInitialLanguage();

  if (!i18n.isInitialized) {
    await i18n.use(initReactI18next).init({
      resources,
      lng: initialLang,
      fallbackLng: APP_CONFIG.defaultLanguage,
      defaultNS: "common",
      ns: [
        "common",
        "navigation",
        "errors",
        "home",
        "photobooth",
        "memories",
        "scrapbook",
        "export",
        "legal",
      ],
      interpolation: {
        escapeValue: false,
      },
      react: {
        useSuspense: false,
      },
    });
  } else {
    await i18n.changeLanguage(initialLang);
  }

  syncHtmlLang(initialLang);
  return i18n;
}

export default i18n;
