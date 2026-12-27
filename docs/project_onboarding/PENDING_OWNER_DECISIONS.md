> **OBSOLETE: this describes the project before Phase 05 was finished.** See `docs/08_release/`.

# Pending Owner Decisions

No pending decision was changed during onboarding. Current behavior is preserved.

## 1. Owner-Pending Decisions

| ID | Decision | Current provisional behavior in code/docs | Effect on Phase 05 | Required owner action |
| :--- | :--- | :--- | :--- | :--- |
| `AUDIT-01` | Brand identity: `NOELW4ANG` vs. `CHRISTMAS WONDERLAND` | Code uses `NOELW4ANG` in `APP_CONFIG.brandName`, `index.html`, i18n, package name `noelw4ang`, database `noelw4ang_db`, storage key `noelw4ang-preferences`, and docs. Owner brief uses `CHRISTMAS WONDERLAND` and tagline "A little place for your Christmas memories." | Affects Photobooth title, permission copy, strip footer brand, page title, storage names, and tests | Confirm official brand and tagline before locking UI copy and storage identifiers |
| `AUDIT-02` | Information architecture: Gallery vs. Frames Gallery and Export & Share | Routes are `/frames`, `/memories`, `/postcards`, `/export`; no `/gallery`. Export is a placeholder route and no ExportModal exists. Navigation has 6 desktop links and mobile More links for Memories, Postcards, Export. | Affects Photobooth review actions and handoff destinations; `/export` is currently a placeholder | Confirm whether Gallery is added, aliased, or omitted, and confirm Export & Share placement |
| `AUDIT-03` | Free Collage scope (P1 proposal) | Domain `StripLayout` includes `"free"`, but photobooth layouts implement only `"1"`, `"2"`, `"3"`, `"4"`, `"6"`. No free collage UI exists. Docs recommend deferring to P1. | Phase 05 expected scope lists only single and 2/3/4/6 strips; free collage should remain out of Phase 05 unless approved | Confirm P1 deferral or include in Phase 05 scope |
| `OPEN-01` | Default language behavior on first visit | `APP_CONFIG.defaultLanguage = "en"`, `detectBrowserLanguage = false`. Saved explicit choice persists; no browser-language auto-detection. | Photobooth permission, countdown, errors, and controls start in English for new visitors until switched | Confirm strict English default or optional Vietnamese browser detection |
| `OPEN-03` | Postcard aspect ratios | `PostcardMeta.aspect` type allows `"4:6" \| "6:4" \| "1:1"`. Docs recommend 4:6 and 6:4 for P0, 1:1 for P1. No postcard UI exists. | Not directly blocking Phase 05, but affects handoff to Postcard Studio | Confirm P0/P1 aspect ratios |
| `OPEN-04` | Print-ready export | No print-ready preset, DPI metadata, bleed, or PDF exists. `APP_CONFIG.exportBounds` defines 2400px desktop / 1920px mobile and JPEG quality 0.92. Docs recommend deferring print-ready to P2. | Not directly blocking Phase 05; Phase 05 strip output should remain compatible with future export bounds | Confirm P2 deferral or specify print requirements |
| `OPEN-05` | Optional audio cues | `preferencesStore.audioCuesEnabled = false` by default. No audio implementation or audio UI exists. Docs recommend optional P1 cues, muted by default. | Phase 05 expected countdown can be visual only; do not add sound without approval | Confirm whether audio cues are P1 and muted by default, or excluded |

## 2. Related Proposed Decisions Not in the Owner List

These are also recorded in Phase 02 as proposed/pending and should not be treated as owner-approved:

| ID | Topic | Current provisional behavior |
| :--- | :--- | :--- |
| `OPEN-02` | Storage warning threshold | `estimateStorageUsage()` warns at 80% usage ratio or 250 MB fallback; no warning UI |
| `AUDIT-04` | Device-aware export bounds | `APP_CONFIG.exportBounds`: 2400px desktop, 1920px mobile, JPEG 0.92; `PhotoStripRenderer` does not yet apply these bounds |
| `TD-05` | Brand/module alignment package | Provisionally retains `NOELW4ANG`, `/frames`, `/memories`, contextual Export + `/export`, Free Collage deferred |
| `TD-09` | Bounded export | Proposed 2400/1920 caps and PNG/JPEG 0.92; not fully implemented |

## 3. Rules for Phase 05 Work

- Do not rename `NOELW4ANG` or change the tagline without `AUDIT-01` approval.
- Do not add `/gallery` or restructure navigation without `AUDIT-02` approval.
- Do not implement Free Collage in Phase 05 without `AUDIT-03` approval.
- Do not enable browser-language auto-detection without `OPEN-01` approval.
- Do not implement postcard aspect-ratio UI without `OPEN-03` approval.
- Do not add print-ready export without `OPEN-04` approval.
- Do not add audio cues unless `OPEN-05` is approved; if added, keep them off by default.
- Preserve existing provisional behavior until the owner explicitly approves a change.
- Record any approval in the decision register and in Phase 05 documentation.
