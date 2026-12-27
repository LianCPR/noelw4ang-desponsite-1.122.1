# NOELW4ANG — UI/UX Decision Log

## 1. Confirmed Design Decisions (Aligned with Phase 00)

| ID | Decision | Rationale |
| :--- | :--- | :--- |
| `UX-01` | Warm Cream (`#FAF5EC`) primary canvas with Burgundy (`#7A1F2B`), Forest (`#1F4232`), Champagne Gold (`#C9A461`), and Warm Brown (`#2E1F16`) | Delivers Cozy Christmas warmth with WCAG 2.2 AA contrast and avoids harsh neon red/green clutter |
| `UX-02` | Dark Warm Espresso (`#18120E`) stage exclusively for Photobooth live camera mode | Separates live capture from post-capture review and keeps the user's face/scene as the visual hero |
| `UX-03` | `Archivo` + `Plus Jakarta Sans` + `Dancing Script` typography stack (Archivo also serves labels/stamps) | Modern Spotify Mix / Circular-inspired character with full, crisp Vietnamese diacritic coverage across every loaded family |
| `UX-04` | Mobile-first bottom navigation bar (`< 1024px`) + slide-up editing sheets in Creative/Postcard Studio | Keeps primary actions in thumb reach and preserves canvas visibility on small screens |
| `UX-05` | Contextual **Export & Share** modal overlay across modules (plus `/export` route fallback) | Eliminates unnecessary page jumps when exporting strips, studio edits, or postcards |
| `UX-06` | Active session draft state preserved across module hops and in-place `EN | VI` language switches | Prevents loss of unsaved creations when moving between Photobooth, Studio, Postcards, and Memories |

---

## 2. Unresolved Stakeholder Decisions (Pending Confirmation)

Per Phase 00 rules, the following items are **not** silently finalized; their design implications and recommended options are documented here for stakeholder sign-off:

| ID | Open Question | Design Implications | Recommended Option (Pending Confirmation) |
| :--- | :--- | :--- | :--- |
| `OPEN-01` | **First-Visit Browser Locale Detection** | Determines whether a first-time visitor with a `vi` browser lands on Vietnamese or English | Default to `en` unless browser locale starts with `vi`, with prominent `EN | VI` switcher in header |
| `OPEN-02` | **Local Storage Capacity Warning Threshold** | Determines when Christmas Memories displays a warning banner and prompts users to download/prune | Show subtle info notice always; show amber warning at ~80% local quota |
| `OPEN-03` | **Postcard Aspect Ratios (`P0` vs. `P1`)** | Affects Postcard Studio template grid, photo crop guides, and export dimensions | Support classic `4:6` portrait/landscape in `P0`; add square `1:1` in `P1` |
| `OPEN-04` | **Print-Ready Export Presets** | Affects Export modal options (standard screen resolution vs. high-DPI print guidance) | Defer dedicated print-ready presets to `P2` while keeping `P0` PNG/JPEG crisp for sharing |
| `OPEN-05` | **Optional Countdown / Shutter Audio Cues** | Requires a mute/unmute icon in Photobooth top bar if enabled | Include as `P1` toggleable audio, **muted by default** |
