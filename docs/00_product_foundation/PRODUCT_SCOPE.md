# NOELW4ANG — Product Scope

## 1. Purpose of This Document

This document defines the complete functional and experiential boundaries of **NOELW4ANG**. It maps every core module, clarifies what is **in scope** versus **out of scope** for the initial foundation, separates **confirmed requirements** from **recommendations**, and identifies **unresolved decisions** that require stakeholder alignment before later phases.

---

## 2. Platform & Access Scope

### Confirmed Scope
- **Platform:** Fully responsive web application supporting Desktop, Laptop, Tablet, and Mobile viewports with equal design and functional attention.
- **Access:** Zero-barrier public access; no forced account creation or login required for any core experience.
- **Internationalization:** Full bilingual support from launch:
  - **English (`en`)** — Default language for first-time visitors.
  - **Vietnamese (`vi`)** — Fully supported secondary language.
  - Accessible language switcher in the main interface, persisted across visits, with optional browser-language initial detection.
  - Brand name **NOELW4ANG** is never translated or altered.

### Out of Scope (Current Foundation)
- Native iOS / Android app-store binaries (covered by responsive mobile web).
- Mandatory user accounts, authentication walls, or social-network feeds.
- E-commerce checkout or physical print-on-demand fulfillment.
- Real-time multi-user collaborative editing over a network.

---

## 3. Core Product Modules — Scope Definition

### Module 1: Home
**Role:** Welcome visitors into the NOELW4ANG Christmas world and route them effortlessly into creating.

| In Scope (Confirmed) | Notes / Boundaries |
| :--- | :--- |
| Christmas landing experience & product introduction | Sets the Cozy Christmas tone without visual clutter |
| Featured creative collections & photobooth templates | Curated highlights linking directly to creation flows |
| Quick access to main experiences | Clear entry points to Photobooth, Creative Studio, Postcard Studio, Frames Gallery, and Memories |
| Seasonal visual elements | Subtle, cohesive festive atmosphere |
| Language switcher (`en` / `vi`) | Accessible from the main header/navigation |

---

### Module 2: Photobooth
**Role:** Deliver an authentic, joyful, and reliable camera-based photo strip experience.

| In Scope (Confirmed) | Notes / Boundaries |
| :--- | :--- |
| Live camera preview & explicit permission handling | Clear pre-permission guidance and friendly fallback if denied |
| Countdown timer | Visual (and optional non-intrusive) countdown before each shot |
| Capture formats: Single photo, 2-photo, 3-photo, 4-photo, and 6-photo strips | User can select layout before or during setup |
| Retake functionality | Ability to retake individual frames or restart a session |
| Camera switching | Front/back or multi-camera switching where supported by device/browser |
| Stream cleanup | Camera stream must be released immediately upon leaving the capture experience |

---

### Module 3: Creative Studio
**Role:** Provide a flexible, cohesive editing workspace for both photobooth captures and user-uploaded photos.

| In Scope (Confirmed) | Notes / Boundaries |
| :--- | :--- |
| Photo editing (adjustments & photo positioning) | Crop, pan, zoom, rotate/align within slots |
| Frame customization | Apply and swap frames from the Frames Gallery |
| Filter selection | Curated festive & film-inspired color treatments |
| Sticker library | Playful Christmas & winter decorative elements |
| Text customization | Add, edit, style, and position custom captions/typography |
| Background customization | Adjust strip/canvas background colors, patterns, or textures |
| Layout editing | Switch or refine photo arrangement and spacing |

---

### Module 4: Frames Gallery
**Role:** Organize NOELW4ANG's signature seasonal frames into an inspiring, browsable collection.

| In Scope (Confirmed) | Notes / Boundaries |
| :--- | :--- |
| Structured collection of 6 core themes: | Each theme must maintain Cozy Christmas cohesion |
| 1. **Classic Christmas** | Timeless holiday warmth, subtle evergreens, and gold accents |
| 2. **Vintage Film** | Analog film borders, date-stamp aesthetics, warm grain |
| 3. **Snowy Dream** | Soft winter whites, delicate frost, airy elegance |
| 4. **Cozy Winter** | Knitted/warm textures, cocoa tones, cabin comfort |
| 5. **Pink Christmas** | Playful, modern pastel-rose holiday charm |
| 6. **Midnight Christmas** | Deep evening tones, starry champagne gold highlights |
| Bilingual theme names & descriptions (`en` / `vi`) | Natural, evocative copy in both languages |

---

### Module 5: Christmas Memories
**Role:** Enable users to collect, arrange, caption, and preserve their holiday creations locally.

| In Scope (Confirmed) | Notes / Boundaries |
| :--- | :--- |
| Photo collections & memory organization | Group and view saved creations and favorite moments |
| Scrapbook layouts | Present memories in warm, album-like arrangements |
| Personal captions | Add dates, notes, or short stories to each memory |
| Local saving | Stored locally on the user's device by default |
| Clear storage & deletion controls | Transparent local storage limits, export/backup, and delete actions |

---

### Module 6: Postcard Studio
**Role:** Turn photos and holiday wishes into shareable Christmas greeting cards.

| In Scope (Confirmed) | Notes / Boundaries |
| :--- | :--- |
| Christmas postcard templates | Curated front/card layouts aligned with the 6 aesthetic themes |
| Photo placement | Insert photobooth strips, studio edits, or uploaded photos |
| Editable text | Custom greetings, recipient/sender names, and bilingual preset wishes (`en` / `vi`) |
| Decorative elements | Seasonal stamps, borders, and stickers |
| Greeting card export | High-quality image export ready for messaging or printing |

---

### Module 7: Export & Share
**Role:** Make saving and sharing finished creations fast, reliable, and high-resolution.

| In Scope (Confirmed) | Notes / Boundaries |
| :--- | :--- |
| High-quality image export | Crisp output suitable for social sharing and personal archiving |
| PNG and JPEG support | User-selectable format |
| Photo strip, studio creation, and postcard export | Unified export experience across all creation modules |
| Download functionality | Direct device download with clear confirmation |
| Native sharing | Trigger OS/browser native share sheet where supported |

---

## 4. Cross-Module Integration

NOELW4ANG is a **combined experience**. Users must be able to move creations seamlessly between modules without dead ends:
- **Home →** Any module (Photobooth, Creative Studio, Frames Gallery, Postcard Studio, Christmas Memories).
- **Frames Gallery →** Launch directly into Photobooth or Creative Studio with the selected frame pre-applied.
- **Photobooth →** Send captured strip directly to **Creative Studio**, **Postcard Studio**, **Christmas Memories**, or **Export & Share**.
- **Creative Studio →** Save to **Christmas Memories**, place into **Postcard Studio**, or **Export & Share**.
- **Christmas Memories →** Re-open in **Creative Studio** / **Postcard Studio** or **Export & Share**.

---

## 5. Confirmed Requirements vs. Recommendations

| Item | Classification | Rationale |
| :--- | :--- | :--- |
| 7 core modules & cross-module flow | **Confirmed** | Explicitly mandated in product decisions |
| 6 Frame Gallery themes | **Confirmed** | Explicitly defined in product scope |
| Strip formats (1, 2, 3, 4, 6) | **Confirmed** | Explicitly defined in Photobooth scope |
| `en` / `vi` bilingual parity from launch | **Confirmed** | Explicitly mandated in i18n requirements |
| Local-only storage by default | **Confirmed** | Explicitly mandated in Privacy & Data principles |
| Allowing photo upload into Creative Studio / Postcard Studio as an alternative to live camera | **Recommendation** | Essential fallback when camera permission is denied or unavailable, and supports "everyone" |
| Bilingual greeting presets in Postcard Studio | **Recommendation** | Accelerates postcard creation for casual visitors in both `en` and `vi` |
| Optional shutter/countdown audio cues (muted or toggleable) | **Recommendation** | Enhances photobooth delight without intruding on quiet environments |

---

## 6. Unresolved Decisions

The following items are intentionally flagged for resolution before UI/UX design and technical architecture (Phase 01+):
1. **Browser-Language Auto-Detection Policy:** Confirm whether first-time visitors with a Vietnamese browser locale should automatically see Vietnamese (`vi`) on arrival or always see English (`en`) until they switch. *(See `I18N_STRATEGY.md` for options.)*
2. **Maximum Local Storage Quota & Warning Threshold:** Define the exact user-facing behavior when local browser storage nears capacity (e.g., prompt to export and prune older memories).
3. **Postcard Aspect Ratios:** Confirm exact supported card formats (e.g., portrait, landscape, square) for P0 vs. P1.
4. **Print-Ready Export Option:** Confirm whether a dedicated print-resolution preset is P1 or P2.
