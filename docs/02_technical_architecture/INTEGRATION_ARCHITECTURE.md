# Integration Architecture

## 1. Unified Hub Integration Model

All seven modules (**Home, Photobooth, Creative Studio, Frames Gallery, Christmas Memories, Postcard Studio, Export & Share**) integrate through three shared contracts—never through direct component coupling:

1. **`sessionDraftStore` (Active Project Bus):** Holds the current `CreativeProject` JSON and exposes typed handoff methods (`startFromFrame`, `loadFromPhotobooth`, `loadIntoPostcard`, `reopenFromMemory`).
2. **`StorageRepository` (IndexedDB Source of Truth):** Stores `PhotoAsset` blobs once and lets Photobooth, Studio, Memories, and Postcards reference them by `photoAssetId` without duplicating binary data.
3. **`AssetRegistry` (Shared Catalog):** Supplies consistent frame themes, filters, stickers, and postcard templates across Home previews, Frames Gallery, Photobooth (`P1` pre-select), Studio, and Postcards.

---

## 2. Localization & Theme Integration

- **Single `i18next` Instance:** All modules read from module-scoped namespaces (`home`, `booth`, `studio`, `frames`, `memories`, `postcards`, `export`, `common`). Toggling `en` ↔ `vi` updates every active module and modal synchronously without interrupting `CameraService` or `sessionDraftStore`.
- **Unified Design Tokens:** All modules share `--noel-*` CSS variables and `src/components/ui` primitives so transitions between Photobooth Review, Studio, and Memories feel like one studio.

---

## 3. Future Optional Integrations (`P2` Extensibility)

- Because `ExportService` is abstracted behind an interface, a future opt-in sharing link adapter or print-ready PDF adapter (`OPEN-04`) can plug into `ExportModal` without modifying Studio, Photobooth, or Memories.
