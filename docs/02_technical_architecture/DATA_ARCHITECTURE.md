# Data Architecture

## 1. Local-First Data Philosophy

All user-generated data—captured photos, uploaded images, active editing drafts, saved memories, albums, and user preferences—lives **100% locally on the user's device**. There is no remote database, no cloud sync, and no account system in the initial release.

---

## 2. Two-Tier Persistence Split

| Storage Mechanism | Data Stored | Why |
| :--- | :--- | :--- |
| **IndexedDB** (via `idb`) | `photos` (original & thumbnail `Blob`s), `memories` (`MemoryItem` + rendered preview `Blob`), `albums` (`Album` metadata), `drafts` (auto-saved `CreativeProject` JSON) | Asynchronous, handles binary `Blob` data cleanly, far larger capacity than `localStorage` |
| **`localStorage`** | `preferences` (`language: "en" \| "vi"`, `lastExportFormat`, `audioCuesEnabled`) | Synchronous read at app startup prevents language flash (`FOUC`) before first paint |

---

## 3. Data Lifecycle & Referential Integrity

- **Photo Deduplication & Orphan Cleanup:** Multiple `CreativeProject`s or `MemoryItem`s (e.g., a strip and a postcard made from the same photo) reference the same `PhotoAsset.id`. When a `MemoryItem` is deleted, `StorageRepository` checks whether any remaining `MemoryItem` or active `draft` still references its `PhotoAsset` IDs before garbage-collecting orphaned `PhotoAsset` blobs.
- **No Permanent-Storage Promises:** UI copy clearly states that local browser storage is tied to the current device/browser and can be cleared by browser settings or OS storage pressure.
