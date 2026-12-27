# NOELW4ANG — Product Requirements

## 1. Overview

This document translates the **NOELW4ANG** vision and scope into structured functional and non-functional product requirements across all seven core modules, cross-cutting platform capabilities, privacy, and internationalization (`en` / `vi`).

Requirements are tagged by priority:
- **P0 (Essential):** Required for the first functional release.
- **P1 (Important):** Included once the P0 experience is stable.
- **P2 (Future):** Advanced capabilities for future expansion.

Requirements are also tagged by status:
- **Confirmed:** Mandated by final product decisions.
- **Recommended:** Proposed to fulfill confirmed goals cleanly; subject to confirmation.

---

## 2. Module Requirements

### 2.1 Home (`REQ-HOME`)

| ID | Requirement | Priority | Status |
| :--- | :--- | :--- | :--- |
| `REQ-HOME-01` | Present a cohesive Cozy Christmas landing experience introducing NOELW4ANG and its tagline *"Make Your Christmas Memories."* | P0 | Confirmed |
| `REQ-HOME-02` | Provide immediate, clear quick-access entry points to Photobooth, Creative Studio, Frames Gallery, Postcard Studio, and Christmas Memories. | P0 | Confirmed |
| `REQ-HOME-03` | Showcase featured photobooth templates and featured creative collections that users can launch directly into creation. | P0 | Confirmed |
| `REQ-HOME-04` | Include subtle, non-cluttering seasonal visual elements consistent across Desktop, Tablet, and Mobile. | P0 | Confirmed |
| `REQ-HOME-05` | Display an accessible language switcher (`en` / `vi`) in the main interface. | P0 | Confirmed |

---

### 2.2 Photobooth (`REQ-BOOTH`)

| ID | Requirement | Priority | Status |
| :--- | :--- | :--- | :--- |
| `REQ-BOOTH-01` | Request explicit browser camera permission only after clear user-facing explanation; never surprise-prompt on initial landing. | P0 | Confirmed |
| `REQ-BOOTH-02` | Display a smooth live camera preview sized appropriately for Desktop, Tablet, and Mobile viewports. | P0 | Confirmed |
| `REQ-BOOTH-03` | Provide a visible countdown timer before each capture. | P0 | Confirmed |
| `REQ-BOOTH-04` | Support single photo capture as well as 2-photo, 3-photo, 4-photo, and 6-photo strip formats. | P0 | Confirmed |
| `REQ-BOOTH-05` | Provide retake functionality (retake an individual frame or restart the strip session). | P0 | Confirmed |
| `REQ-BOOTH-06` | Support camera switching (e.g., front/rear or multiple connected cameras) where supported by the user's device and browser. | P0 | Confirmed |
| `REQ-BOOTH-07` | Immediately stop and release the camera stream when the user leaves the capture experience. | P0 | Confirmed |
| `REQ-BOOTH-08` | Provide friendly recovery states if camera permission is denied, blocked, or no camera is available—including a direct option to upload photos to Creative Studio. | P0 | Confirmed |
| `REQ-BOOTH-09` | Allow users to preview and pre-select a frame theme before or after capturing a strip. | P1 | Recommended |
| `REQ-BOOTH-10` | Provide optional, toggleable countdown/shutter sound cues (off or respectful of mute). | P1 | Recommended |

---

### 2.3 Creative Studio (`REQ-STUDIO`)

| ID | Requirement | Priority | Status |
| :--- | :--- | :--- | :--- |
| `REQ-STUDIO-01` | Accept photos seamlessly from Photobooth captures or direct device photo uploads. | P0 | Confirmed |
| `REQ-STUDIO-02` | Support frame customization using themes from the Frames Gallery. | P0 | Confirmed |
| `REQ-STUDIO-03` | Provide a curated Christmas & vintage filter selection with live preview. | P0 | Confirmed |
| `REQ-STUDIO-04` | Provide a Christmas sticker library (place, move, resize, rotate, remove). | P0 | Confirmed |
| `REQ-STUDIO-05` | Provide text customization (add captions, edit copy, choose seasonal typography styles, colors, and placement). | P0 | Confirmed |
| `REQ-STUDIO-06` | Support photo positioning within frames/slots (pan, zoom/scale, adjust framing). | P0 | Confirmed |
| `REQ-STUDIO-07` | Support background customization (curated holiday colors, subtle textures, or patterns). | P1 | Confirmed |
| `REQ-STUDIO-08` | Support layout editing (adjust strip/collage arrangement, spacing, or border proportions). | P1 | Confirmed |
| `REQ-STUDIO-09` | Provide undo/redo for editing actions to encourage fearless experimentation. | P1 | Recommended |

---

### 2.4 Frames Gallery (`REQ-FRAMES`)

| ID | Requirement | Priority | Status |
| :--- | :--- | :--- | :--- |
| `REQ-FRAMES-01` | Present a structured, browsable gallery of Christmas frames organized into six core collections: **Classic Christmas**, **Vintage Film**, **Snowy Dream**, **Cozy Winter**, **Pink Christmas**, and **Midnight Christmas**. | P0 | Confirmed |
| `REQ-FRAMES-02` | Allow users to preview how each frame looks across supported photo/strip formats. | P0 | Confirmed |
| `REQ-FRAMES-03` | Allow users to launch directly into Photobooth or Creative Studio with a chosen frame pre-selected. | P0 | Confirmed |
| `REQ-FRAMES-04` | Display natural, evocative frame titles and descriptions in both English and Vietnamese. | P0 | Confirmed |
| `REQ-FRAMES-05` | Support filtering or browsing frames by theme or compatible layout format. | P1 | Recommended |

---

### 2.5 Christmas Memories (`REQ-MEM`)

| ID | Requirement | Priority | Status |
| :--- | :--- | :--- | :--- |
| `REQ-MEM-01` | Allow users to save finished photos, strips, and postcards locally on their device. | P0 | Confirmed |
| `REQ-MEM-02` | Display saved items in an organized Christmas Memories view with personal captions. | P0 | Confirmed |
| `REQ-MEM-03` | Provide clear local storage status, explanation of browser-local limitations, and explicit deletion controls. | P0 | Confirmed |
| `REQ-MEM-04` | Provide curated scrapbook layouts and multi-photo collection organization (e.g., grouping by occasion or theme). | P1 | Confirmed |
| `REQ-MEM-05` | Allow users to re-open a saved memory in Creative Studio, Postcard Studio, or Export & Share. | P1 | Recommended |
| `REQ-MEM-06` | Provide an exportable/importable local backup bundle so users can move memories across devices without a cloud account. | P2 | Recommended |

---

### 2.6 Postcard Studio (`REQ-CARD`)

| ID | Requirement | Priority | Status |
| :--- | :--- | :--- | :--- |
| `REQ-CARD-01` | Provide curated Christmas postcard templates aligned with the Cozy Christmas aesthetic. | P0 | Confirmed |
| `REQ-CARD-02` | Support placing Photobooth strips, Creative Studio creations, or uploaded photos into postcard templates. | P0 | Confirmed |
| `REQ-CARD-03` | Support editable greeting text (message, recipient, sender) with seasonal typography. | P0 | Confirmed |
| `REQ-CARD-04` | Provide decorative postcard elements (stamps, seals, seasonal stickers). | P1 | Confirmed |
| `REQ-CARD-05` | Offer curated bilingual holiday greeting presets in English and Vietnamese. | P1 | Recommended |
| `REQ-CARD-06` | Support dedicated greeting card export via Export & Share. | P0 | Confirmed |

---

### 2.7 Export & Share (`REQ-EXPORT`)

| ID | Requirement | Priority | Status |
| :--- | :--- | :--- | :--- |
| `REQ-EXPORT-01` | Export crisp, high-quality images for photo strips, Creative Studio compositions, and postcards. | P0 | Confirmed |
| `REQ-EXPORT-02` | Support both **PNG** and **JPEG** export formats. | P0 | Confirmed |
| `REQ-EXPORT-03` | Provide reliable direct download to the user's device with clear success confirmation. | P0 | Confirmed |
| `REQ-EXPORT-04` | Support native device sharing where supported by the user's browser/OS. | P1 | Confirmed |
| `REQ-EXPORT-05` | Provide optional export presets (e.g., social story/square framing or print-ready guidance). | P2 | Recommended |

---

## 3. Cross-Cutting Requirements

### 3.1 Internationalization (`REQ-I18N`)
- `REQ-I18N-01` **(P0, Confirmed):** Full bilingual support for **English (`en`, default)** and **Vietnamese (`vi`)** across all user-facing text, navigation, instructions, permissions, errors, empty states, frames, filters, memories, postcards, export, and accessibility labels.
- `REQ-I18N-02` **(P0, Confirmed):** Language switcher accessible from the main interface; user selection persisted across visits.
- `REQ-I18N-03` **(P0, Confirmed):** Optional browser-language initial preference detection (never overriding an explicit user choice).
- `REQ-I18N-04` **(P0, Confirmed):** **NOELW4ANG** brand name must remain untranslated and unmodified.

### 3.2 Privacy & Data (`REQ-PRIV`)
- `REQ-PRIV-01` **(P0, Confirmed):** Photos remain local by default; zero automatic or silent uploads.
- `REQ-PRIV-02` **(P0, Confirmed):** No forced account registration or unnecessary personal data collection.
- `REQ-PRIV-03` **(P0, Confirmed):** Explicit camera permission handling and immediate stream release upon exit.

### 3.3 Responsive & Accessible Experience (`REQ-UX`)
- `REQ-UX-01` **(P0, Confirmed):** Full functional and visual parity across Desktop, Laptop, Tablet, and Mobile.
- `REQ-UX-02` **(P0, Confirmed):** Keyboard accessibility, visible focus indicators, and bilingual screen-reader labels.
- `REQ-UX-03` **(P0, Confirmed):** Graceful handling of slow networks, denied permissions, and low-storage conditions.
