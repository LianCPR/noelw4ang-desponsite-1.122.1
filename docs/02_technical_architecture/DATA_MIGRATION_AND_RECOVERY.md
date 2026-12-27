# Data Migration & Recovery Strategy

## 1. Schema Versioning & Migrations

- IndexedDB upgrades run deterministically inside `openDB(dbName, version, { upgrade(db, oldVersion, newVersion, tx) })`.
- Every schema change increments `DB_VERSION` and implements an additive, idempotent `if (oldVersion < N)` migration block—never dropping user stores destructively.
- **Migration Failure Safety:** If `openDB` throws a `VersionError` or corrupt-store error, catch it at startup, log diagnostics locally, and present a friendly bilingual recovery dialog offering **"Retry"** or **"Reset Local Storage"** (only with explicit user confirmation).

---

## 2. Interrupted Writes & Corrupt Records

- **Interrupted Writes:** IndexedDB transactions are atomic—if a tab closes mid-save, the incomplete transaction rolls back automatically.
- **Missing `PhotoAsset` / Corrupt Blob:** If a `MemoryItem` references a missing `PhotoAsset` during re-edit, render the stored `renderedPreviewBlob` as a read-only fallback with a clear bilingual notice (*"Original photo unavailable; preview preserved"*).
- **Orphaned Blobs:** Run a lightweight, non-blocking background sweep on Memories load to clean up `PhotoAsset` records not referenced by any `MemoryItem` or active `draft` (older than 24h).

---

## 3. Backup & Recovery (`P2` Extensibility)

- In **P0/P1**, users protect memories by downloading PNG/JPEG exports.
- In **P2**, the schema cleanly supports exporting a self-contained `.zip` / JSON+Blobs backup bundle for cross-device transfer without requiring a cloud backend.
