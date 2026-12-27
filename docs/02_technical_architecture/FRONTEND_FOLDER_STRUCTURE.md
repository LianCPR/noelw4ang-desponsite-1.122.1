# Frontend Folder Structure

```text
src/
├── app/                        # App bootstrap, providers, global ErrorBoundary, AppShell
│   ├── App.tsx
│   ├── providers.tsx
│   └── router.tsx
├── config/                     # Brand constant (APP_BRAND), export limits, quota thresholds, breakpoints
│   └── appConfig.ts
├── domain/                     # Pure TypeScript models & deterministic math (zero React/DOM imports)
│   ├── models/                 # PhotoAsset, CreativeProject, MemoryItem, Album, AssetMetadata
│   ├── layout/                 # Strip geometry (1, 2, 3, 4, 6), postcard aspect math, crop bounds
│   ├── history/                # Immutable snapshot stack for Undo/Redo
│   └── validation/             # File type/size validation, caption/text limits
├── features/                   # Self-contained product modules (no cross-feature internal imports)
│   ├── home/
│   ├── photobooth/             # PermissionScreen, CameraStage, Countdown, StripReview
│   ├── studio/                 # CanvasViewport, ToolRail, FramesPanel, FiltersPanel, StickersPanel, TextPanel
│   ├── frames/                 # ThemeFilterBar, FrameGrid, FrameDetailModal
│   ├── memories/               # MemoriesGrid, ScrapbookView (P1), StorageMeter, MemoryDetailModal
│   ├── postcards/              # TemplatePicker, PostcardCanvas, GreetingEditor
│   └── export/                 # ExportModal, FormatSelector, ShareActions
├── components/                 # Shared reusable UI primitives & creative previews
│   ├── ui/                     # Button, Card, Modal, BottomSheet, Toast, Skeleton, EmptyState
│   ├── navigation/             # DesktopHeader, MobileBottomNav, LanguageSwitcher, Footer
│   └── creative/               # PhotoStripPreview, FrameThumbnail, PolaroidCard
├── stores/                     # Zustand stores (sessionDraftStore, photoboothStore, uiStore, preferencesStore)
├── services/                   # Infrastructure adapters (browser APIs wrapped behind clean interfaces)
│   ├── camera/                 # CameraService (MediaDevices lifecycle & cleanup)
│   ├── canvas/                 # CanvasRenderer, FilterPipeline, TextMeasurer, FontLoader
│   ├── storage/                # IndexedDB (idb) repositories, QuotaService, BlobCache (ObjectURL cleanup)
│   ├── assets/                 # AssetRegistry (frames, stickers, filters, postcard templates)
│   └── export/                 # DownloadService, WebShareService
├── hooks/                      # Shared hooks (useBreakpoint, useDraftBlocker, useObjectUrl, useReducedMotion)
├── i18n/                       # i18next setup & bilingual JSON namespaces
│   ├── index.ts
│   └── locales/
│       ├── en/                 # common.json, home.json, booth.json, studio.json, frames.json, memories.json, postcards.json, export.json
│       └── vi/                 # 1:1 key parity with en/
├── styles/                     # tokens.css (--noel-* variables), typography.css, tailwind.css
├── assets/                     # Static SVG frames, stickers, decorative motifs, textures
└── types/                      # Shared TypeScript utility types & ambient declarations
```
