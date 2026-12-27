# Storage Strategy & Quota Management

## 1. Realistic Browser Quota Behavior

Browser IndexedDB quotas vary widely (e.g., percentage of free disk space on Chrome/Edge, ~1GB soft cap or prompt on Safari, severely restricted/ephemeral in Private Browsing). The architecture **never assumes a fixed quota**.

---

## 2. Storage Estimation & Warning Thresholds (`OPEN-02`)

- **Estimation (`QuotaService`):** Use `navigator.storage?.estimate()` to read `{ usage, quota }` where supported; fall back to counting stored `Blob` byte sizes in IndexedDB when `estimate()` is unavailable.
- **Provisional Warning Threshold (`PROPOSED`):**
  - Display a subtle, non-intrusive storage indicator in **Christmas Memories**.
  - Trigger an **amber warning banner** when estimated usage reaches **≥ 80%** of reported quota (or when local stored blobs exceed a safe fallback threshold like `~250MB`), encouraging users to download favorites and prune old drafts.

---

## 3. Error & Edge-Case Handling

| Condition | Detection | UX & Recovery Behavior |
| :--- | :--- | :--- |
| **`QuotaExceededError`** | Catch `DOMException` on `put`/`add` | Abort write cleanly; show bilingual dialog offering **"Download Current Creation"** + **"Manage / Delete Old Memories"** |
| **Private / Incognito Mode** | `indexedDB.open` fails or volatile quota | Fall back to **in-memory session store** for current tab; display clear banner that memories cannot persist after closing tab, emphasizing **Download Image** |
| **Thumbnail vs. Full-Res** | On capture/upload | Generate a lightweight `~400px` JPEG thumbnail (`~30–60KB`) alongside the original blob so gallery browsing stays fast and low-memory |
