import { create } from "zustand";
import { persist } from "zustand/middleware";
import { APP_CONFIG, type SupportedLanguage } from "@/app/config/appConfig";

export interface PreferencesState {
  language: SupportedLanguage;
  hasExplicitLanguageChoice: boolean;
  lastExportFormat: "png" | "jpeg" | "webp";
  audioCuesEnabled: boolean; // P1: muted by default (OPEN-05)

  setLanguage: (language: SupportedLanguage, explicit?: boolean) => void;
  setLastExportFormat: (format: "png" | "jpeg" | "webp") => void;
  setAudioCuesEnabled: (enabled: boolean) => void;
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      language: APP_CONFIG.defaultLanguage,
      hasExplicitLanguageChoice: false,
      lastExportFormat: "png",
      audioCuesEnabled: false,

      setLanguage: (language, explicit = true) =>
        set({
          language,
          hasExplicitLanguageChoice: explicit,
        }),
      setLastExportFormat: (lastExportFormat) => set({ lastExportFormat }),
      setAudioCuesEnabled: (audioCuesEnabled) => set({ audioCuesEnabled }),
    }),
    {
      name: "noelw4ang-preferences",
    },
  ),
);
