# Domain Model

## 1. Core Entities (Pure TypeScript)

All entities are designed to be **non-destructive**, **serializable** (for IndexedDB & Undo/Redo), and **extensible** (supporting `Free Collage` in `P1` without breaking `P0` strips).

```mermaid
classDiagram
    class PhotoAsset {
        +string id
        +Blob originalBlob
        +Blob thumbnailBlob
        +number width
        +number height
        +string source ("camera" | "upload")
        +number createdAt
    }

    class CreativeProject {
        +string id
        +ProjectKind kind ("strip" | "single" | "postcard" | "collage")
        +LayoutType layout ("1" | "2" | "3" | "4" | "6" | "free")
        +string frameId
        +string filterId
        +string backgroundId
        +PhotoSlot[] slots
        +StickerLayer[] stickers
        +TextLayer[] texts
        +PostcardMeta? postcard
        +number updatedAt
    }

    class PhotoSlot {
        +string slotId
        +string? photoAssetId
        +Transform2D cropTransform
    }

    class MemoryItem {
        +string id
        +string title
        +string caption
        +string? albumId
        +CreativeProject projectSnapshot
        +Blob renderedPreviewBlob
        +number createdAt
        +number updatedAt
    }

    class Album {
        +string id
        +string name
        +string? description
        +string themeTag
        +number createdAt
    }

    CreativeProject "1" *-- "1..*" PhotoSlot
    PhotoSlot --> PhotoAsset : references
    MemoryItem "1" *-- "1" CreativeProject
    MemoryItem --> Album : optional
```

---

## 2. Key Value Objects

- **`Transform2D`:** `{ x: number; y: number; scale: number; rotation: number }` — normalized (`0..1` relative to slot/canvas) so compositions scale identically between CSS preview and high-res Canvas export.
- **`FilterConfig`:** `{ id: string; brightness: number; contrast: number; saturation: number; warmth: number; grain: number; vignette: number; blur: number }`.
- **`StickerLayer`:** `{ id: string; stickerId: string; x: number; y: number; scale: number; rotation: number; zIndex: number }`.
- **`TextLayer`:** `{ id: string; content: string; fontFamily: FontId; color: string; fontSizeNorm: number; align: "left" | "center" | "right"; x: number; y: number; rotation: number }`.
- **`PostcardMeta`:** `{ templateId: string; aspect: "4:6" | "6:4" | "1:1"; to: string; message: string; from: string }`.
- **`UserPreferences`:** `{ language: "en" | "vi"; audioCuesEnabled: boolean; lastExportFormat: "png" | "jpeg" }`.
