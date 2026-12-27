# Folder Structure (Implemented)

```text
src/
├── app/
│   ├── config/appConfig.ts        # Brand, DB, i18n, storage & export config
│   ├── layouts/AppShell.tsx       # Responsive header, bottom nav, footer, skip link
│   ├── router/routes.tsx          # Lazy-loaded routes + Suspense + ErrorBoundary
│   ├── App.tsx
│   └── AppProviders.tsx           # MotionConfig, I18nextProvider, StorageContext, ToastRegion
├── components/
│   ├── shared/                    # ErrorBoundary, LanguageSwitcher, ToastRegion
│   └── ui/                        # Button, IconButton, Container, Card, Surface, Typography, LoadingIndicator, Skeleton, EmptyState, ErrorState, Modal
├── domain/
│   ├── models/creative.ts         # Core TS entities (CreativeProject, PhotoAssetRecord, MemoryItemRecord, AlbumRecord, DraftRecord)
│   └── repositories/storageRepository.ts
├── features/
│   ├── home/HomePage.tsx          # Foundational Cozy Christmas landing page
│   ├── shared/ModuleShellPage.tsx # Temporary route shells for Phase 04–10 modules
│   └── errors/NotFoundPage.tsx
├── i18n/
│   ├── index.ts                   # i18next initialization & <html lang> sync
│   └── locales/{en,vi}/           # common.json, navigation.json, errors.json, home.json
├── infrastructure/
│   ├── database/noelDb.ts         # idb schema & openNoelDatabase
│   ├── repositories/indexedDbStorageRepository.ts  # IndexedDB + InMemory fallback
│   └── storage/storageBootstrap.ts                 # Storage init & QuotaService estimation
├── stores/                        # sessionDraftStore, photoboothStore, preferencesStore, uiStore
├── styles/                        # tokens.css (--noel-*), globals.css
├── test/                          # Vitest setup & foundational tests
└── main.tsx                       # Bootstrap sequence (i18n -> React mount)
```
