# Privacy Implementation

## 1. Zero-Upload Guarantee

- **100% On-Device Operations:** Live camera preview, countdown capture, photo decoding, filtering, frame/sticker/text composition, PNG/JPEG encoding, and IndexedDB persistence execute **entirely inside the user's browser**.
- **No Network Transmission of User Content:** The application makes **zero** network requests containing user photos, captions, albums, or camera frames. (Static assets and fonts are fetched via standard GET requests only.)

---

## 2. Camera Privacy Controls

1. **No Silent Activation:** `getUserMedia` is gated behind an explicit user click on *"Enable Camera"* after reading a plain-language privacy notice (`en` / `vi`).
2. **Immediate Track Disposal:** Leaving Photobooth, switching routes, or hiding the tab immediately stops all `MediaStreamTrack`s (`track.stop()`) so the hardware camera LED turns off.

---

## 3. User Control Over Local Data

- **Browser Data Clearing:** Clearing site data/cookies in browser settings wipes `noelw4ang_db` (IndexedDB) and `localStorage` completely—leaving zero server-side remnants.
- **In-App Deletion:** Users can delete individual `MemoryItem`s (which also garbage-collects unreferenced `PhotoAsset` blobs) or clear all memories via a two-step confirmation dialog.
- **No Tracking PII:** No analytics cookies, no fingerprinting, and no account/email collection.
