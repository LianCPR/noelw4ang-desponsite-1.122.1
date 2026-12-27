# Phase 02 Decision Register

Consolidated register of all **Confirmed**, **Proposed**, and **Pending Owner Approval** decisions from Phase 02.

| ID | Topic | Disposition | Status | Owner Approval Required? |
| :--- | :--- | :--- | :--- | :--- |
| `TD-01` | Zero-backend static SPA | Client-side only for MVP | **CONFIRMED** | No |
| `TD-02` | Local-only photo storage & camera stream cleanup | Zero uploads; `track.stop()` on exit | **CONFIRMED** | No |
| `TD-03` | `en` / `vi` bilingual parity | `i18next` namespaces + `<html lang>` sync | **CONFIRMED** | No |
| `TD-04` | Modular Monolith SPA + 4 Zustand stores | Feature-sliced architecture | **PROPOSED** | No (engineering) |
| `TD-05` / `AUDIT-01` | Brand identity (`NOELW4ANG` vs. `CHRISTMAS WONDERLAND`) | Provisionally keep `NOELW4ANG` via `APP_BRAND` config | **PROPOSED** | **Yes** |
| `AUDIT-02` | 7th Module (`Export & Share` modal/route vs. `Gallery`) | Contextual `ExportModal` + `/export`; optional `P1` Gallery | **PROPOSED** | **Yes** |
| `AUDIT-03` | Free Collage scope | Defer Free Collage to `P1`; `1/2/3/4/6` strips in `P0` | **PROPOSED** | **Yes** |
| `AUDIT-04` | Bounded device-aware export resolution | `2400px` desktop / `1920px` mobile long edge; PNG + JPEG `0.92` | **PROPOSED** | Recommended |
| `OPEN-01` | Browser language auto-detection | `en` default, optional `vi` auto-detect if no saved pref | **PROPOSED** | **Yes** |
| `OPEN-02` | Storage quota warning threshold | `navigator.storage.estimate()` + 80% warning banner | **PROPOSED** | Recommended |
| `OPEN-03` | Postcard aspect ratios | `4:6` & `6:4` in `P0`; `1:1` in `P1` | **PROPOSED** | **Yes** |
| `OPEN-04` | Print-ready export (300 DPI / PDF / bleed) | Defer to `P2` | **PROPOSED** | **Yes** |
| `OPEN-05` | Optional countdown/shutter audio cues | `P1`, muted by default | **PROPOSED** | **Yes** |

## Implementation notes (no decision taken here)

- AUDIT-04: export keeps the existing 2400 / 1920 px bounds; awaiting the owner.
- OPEN-03: postcards offer 2:3 and 3:2 only; 1:1 is not offered.
- OPEN-04: print-ready export is not implemented.
- AUDIT-01 and AUDIT-02: unchanged; the app keeps the NOELW4ANG name and the existing routes.
