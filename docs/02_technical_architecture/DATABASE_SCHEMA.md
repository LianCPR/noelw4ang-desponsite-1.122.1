# Database Schema (IndexedDB)

**Database Name:** `noelw4ang_db` *(or configurable via `APP_CONFIG.dbName` pending `AUDIT-01`)*  
**Initial Schema Version:** `1`  
**Wrapper:** `idb` (typed `DBSchema`)

---

## 1. Object Stores & Indexes

| Object Store | Key Path | Indexes | Record Contents |
| :--- | :--- | :--- | :--- |
| **`photos`** | `id` (`string`, UUID) | `by-createdAt` (`createdAt`) | `id`, `originalBlob` (`Blob`), `thumbnailBlob` (`Blob`), `width`, `height`, `source` (`"camera" \| "upload"`), `createdAt` |
| **`memories`** | `id` (`string`, UUID) | `by-createdAt` (`createdAt`), `by-albumId` (`albumId`) | `id`, `title`, `caption`, `albumId?`, `projectSnapshot` (`CreativeProject` JSON), `renderedPreviewBlob` (`Blob`), `createdAt`, `updatedAt` |
| **`albums`** | `id` (`string`, UUID) | `by-createdAt` (`createdAt`) | `id`, `name`, `description?`, `themeTag`, `createdAt` |
| **`drafts`** | `id` (`"active-studio" \| "active-postcard"`) | `by-updatedAt` (`updatedAt`) | `id`, `project` (`CreativeProject`), `updatedAt` |

---

## 2. CRUD & Transaction Boundaries

- **Atomic Writes:** Saving a new `MemoryItem` writes both any new `PhotoAsset` records and the `MemoryItem` inside a single `readwrite` transaction where possible, preventing half-written states.
- **Paginated / Cursor Reads:** `MemoriesPage` loads `renderedPreviewBlob` thumbnails using reverse cursor pagination (`by-createdAt`, `prev`) in batches (e.g., `24` items per page) so hundreds of memories never spike memory.
- **Export History:** Not persisted as a separate store in MVP (optional `P2` metadata only if needed); `memories` already tracks saved creations.
