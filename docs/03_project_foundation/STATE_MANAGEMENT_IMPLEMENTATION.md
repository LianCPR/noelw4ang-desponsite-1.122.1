# State Management Implementation

Four focused Zustand stores implemented in `src/stores/`:
1. **`sessionDraftStore.ts`:** Holds active `CreativeProject` (`present`), 25-step `past`/`future` Undo/Redo stacks, `selectedFrameTheme`, and `isDirty` flag.
2. **`photoboothStore.ts`:** Ephemeral capture session state (`permissionState`, `selectedLayout` `1|2|3|4|6`, `activeDeviceId`, `mirrorPreview`, `countdownSeconds`, `capturedAssetIds`).
3. **`preferencesStore.ts`:** Persisted via Zustand `persist` (`noelw4ang-preferences` in `localStorage`) storing `language` (`en`|`vi`), `hasExplicitLanguageChoice`, `lastExportFormat`, and `audioCuesEnabled` (`false` by default).
4. **`uiStore.ts`:** Ephemeral UI state for `toasts`, `isExportModalOpen`, `isMobileMoreOpen`, and `storageStatus`.
