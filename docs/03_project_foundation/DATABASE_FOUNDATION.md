# Database Foundation

- **Database:** `noelw4ang_db` (version `1`) via `idb` in `src/infrastructure/database/noelDb.ts`.
- **Object Stores:** `photos` (`by-createdAt`), `memories` (`by-createdAt`, `by-albumId`), `albums` (`by-createdAt`), and `drafts` (`by-updatedAt`).
- **Repository Pattern:** `StorageRepository` interface (`src/domain/repositories/storageRepository.ts`) implemented by:
  - `IndexedDbStorageRepository` (wraps `QuotaExceededError` into `QuotaExceededStorageError`).
  - `InMemoryStorageRepository` (automatic fallback when `indexedDB` is unavailable or fails to initialize, paired with a visible user notice that creations are temporary until downloaded).
- **Storage Estimation:** `estimateStorageUsage()` inspects `navigator.storage.estimate()` and flags `isNearQuota` at the provisional 80% threshold (`OPEN-02`).
- **Privacy:** Zero external uploads and zero automatic camera requests at startup.
