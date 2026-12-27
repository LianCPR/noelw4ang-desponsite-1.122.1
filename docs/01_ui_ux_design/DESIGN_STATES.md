# NOELW4ANG — Design States Specification

## 1. Standard Interactive States (All Controls)

Every button, card, tab, and input across **NOELW4ANG** defines:
- **Default:** Resting palette token (`#7A1F2B`, `#1F4232`, or `#FFFDF9` with `#D8CBB8` border).
- **Hover:** Subtle surface/shade shift (`#5E1520`, `#163024`, or `#F2E9DA`) + `2px` card lift where applicable.
- **Focus:** `2px` solid `#7A1F2B` (or `#FFFDF9` on dark stages) with `2px` offset (`:focus-visible`).
- **Active / Pressed:** Darkened shade (`#4A1019`) + subtle `scale(0.97)` press.
- **Disabled:** `0.45` opacity, `cursor: not-allowed`, removed from hover elevation.

---

## 2. Screen & System States Matrix

| Module / Context | Loading State | Empty State | Error State | Success State |
| :--- | :--- | :--- | :--- | :--- |
| **Home** | Warm Linen (`#F2E9DA`) skeleton cards for featured templates | N/A (always shows curated starting points) | Graceful fallback if decorative media fails to load | Smooth immediate entry into chosen module |
| **Photobooth** | *"Starting camera..."* spinner on dark `#18120E` stage | Pre-permission screen before camera starts | **Permission Denied / No Camera:** Friendly `en`/`vi` guide + prominent **"Upload Photos Instead"** CTA | Live preview active; capture flash + thumbnail filled; *"Strip Complete!"* review |
| **Creative Studio** | Soft canvas shimmer while applying heavy photo/frame | Warm dropzone: *"Take a photo in Photobooth or upload from your device"* | Unsupported file / oversized image notice with clear retry | *"Saved to Memories"* or *"Applied"* subtle confirmation |
| **Frames Gallery** | Skeleton grid of 6 theme cards | *"No frames match this filter"* + **"Show All Frames"** reset button | Retry prompt if frame preview assets fail | Selected frame highlighted + direct launch into Booth/Studio |
| **Christmas Memories** | Skeleton Polaroid grid while reading local storage | Warm illustrated empty album + **"Start Photobooth"** / **"Open Studio"** CTAs | **Storage Full / Unavailable:** Clear warning explaining local browser limits + **"Download Favorites"** & **"Delete Old Items"** actions | *"Memory saved"* / *"Caption updated"* / *"Memory removed"* toast |
| **Postcard Studio** | Template preview skeleton | Photo slot prompt: *"Add a photo from Studio, Memories, or your device"* | Text overflow warning if greeting exceeds card bounds | Clean preview mode + ready for export |
| **Export & Share** | *"Preparing your high-quality image..."* progress spinner | N/A | *"Couldn't create export. Please try again or switch format."* | **"Your Christmas memory is ready!"** toast + download/share confirmation |
