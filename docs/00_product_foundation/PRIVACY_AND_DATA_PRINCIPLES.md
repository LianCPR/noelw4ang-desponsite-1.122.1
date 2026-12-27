# NOELW4ANG — Privacy & Data Principles

## 1. Core Philosophy

Christmas memories are deeply personal. **NOELW4ANG** is built on a **privacy-first, local-by-default** foundation: users should be able to capture, edit, save, and export their holiday photos with complete confidence that their images never leave their device without their explicit action.

---

## 2. Mandatory Privacy & Data Rules

### 2.1 Explicit Camera Permission
- Camera access must always require explicit browser permission triggered by a clear user action (e.g., tapping *"Enable Camera"* in Photobooth).
- Before the browser prompt appears, NOELW4ANG must display clear, reassuring copy (in `en` and `vi`) explaining that camera video is processed locally in the browser and is never recorded or uploaded.
- If permission is denied or unavailable, NOELW4ANG must respect the decision and provide a frictionless fallback (uploading existing photos to Creative Studio or Postcard Studio).

### 2.2 Immediate Camera Stream Cleanup
- Active camera streams must **never** be retained in the background after the user leaves the Photobooth capture experience (including navigating to another module, switching tabs where appropriate, or closing the capture session).
- The browser camera indicator light must turn off promptly once capture is exited.

### 2.3 Local-by-Default Photo Processing & Storage
- All photo captures, uploads, edits, strips, postcards, and **Christmas Memories** remain on the user's device by default.
- NOELW4ANG must **not** upload user photos to any server without explicit, informed user consent (applicable only if an optional opt-in sharing feature is ever introduced in P2).

### 2.4 Zero Unnecessary Personal Data Collection
- No forced account registration, email address, phone number, or profile creation is required for any core experience.
- Only minimal, non-identifying preference data (such as the user's selected language `en` or `vi`) should be persisted locally.

### 2.5 Transparent Local Storage Limitations
- Because **Christmas Memories** relies on browser-local storage by default, users must be clearly informed (in `en` and `vi`) that:
  - Saved memories live on the current device and browser only.
  - Clearing browser data, using private/incognito mode, or switching devices will not carry memories over automatically.
  - Device/browser storage has finite capacity.
- Users should be gently encouraged to **download** important creations as PNG or JPEG files for permanent safekeeping.

### 2.6 Clear Download & Deletion Controls
- Every saved memory must have a clear, accessible **Download** action and a clear **Delete** action (with confirmation for destructive removal).
- Users must be able to clear individual items or their entire local Christmas Memories collection cleanly at any time.

---

## 3. Bilingual Privacy Communication (`en` & `vi`)

All privacy notices, camera permission explanations, local storage reminders, and deletion confirmations must be written in clear, warm, non-legalese **English** and **Vietnamese** so every visitor understands how their memories are protected.
