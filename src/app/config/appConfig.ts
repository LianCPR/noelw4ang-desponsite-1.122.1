/**
 * Central application configuration.
 *
 * Provisional decisions (pending owner approval per PHASE_02_DECISION_REGISTER.md):
 * - brandName: "NOELW4ANG" (AUDIT-01: NOELW4ANG vs CHRISTMAS WONDERLAND)
 * - detectBrowserLanguage: false (OPEN-01: strict "en" default vs optional "vi" auto-detect)
 */
export const APP_CONFIG = {
  brandName: "NOELW4ANG",
  dbName: "noelw4ang_db",
  dbVersion: 3,
  defaultLanguage: "en" as const,
  supportedLanguages: ["en", "vi"] as const,
  detectBrowserLanguage: false,
  storageWarningThresholdRatio: 0.8,
  storageFallbackWarningBytes: 250 * 1024 * 1024, // 250MB
  exportBounds: {
    desktopMaxLongEdge: 2400,
    mobileMaxLongEdge: 1920,
    defaultJpegQuality: 0.92,
  },
  creator: {
    displayName: "hai dangg",
    role: {
      en: "Creator & Developer",
      vi: "Tác giả & Phát triển",
    },
    personalSite: {
      label: "Portfolio",
      url: "https://www.instagram.com/4ang_d/",
    },
    socials: [
      { id: "github", label: "GitHub", url: "https://github.com/LianCPR" },
      { id: "facebook", label: "Facebook", url: "https://www.facebook.com/ethprr" },
      { id: "instagram", label: "Instagram", url: "https://instagram.com/4ang_d/" },
      { id: "tiktok", label: "TikTok", url: "https://www.tiktok.com/@its_dang.swift" },
    ],
  },
} as const;

export type SupportedLanguage = (typeof APP_CONFIG.supportedLanguages)[number];
