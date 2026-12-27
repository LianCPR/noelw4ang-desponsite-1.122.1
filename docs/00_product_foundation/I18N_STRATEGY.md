# NOELW4ANG — Internationalization (i18n) Strategy

## 1. Strategic Mandate

Internationalization is a **core product requirement** of **NOELW4ANG**, not a post-launch enhancement. From day one, NOELW4ANG must serve visitors seamlessly in two languages:
- **English (`en`)** — Default language for first-time visitors.
- **Vietnamese (`vi`)** — Fully supported secondary language with complete functional and emotional parity.

---

## 2. Core Language Rules

1. **Default Language:** First-time visitors see **English (`en`)** by default.
2. **Optional Initial Browser Detection:** Browser language preference (`vi` / `vi-VN`) may be used as an optional initial preference *only* when no explicit user choice has been saved yet. *(Flagged as an unresolved product decision below for final confirmation.)*
3. **Accessible Language Switcher:** A clear, intuitive language switcher (`EN | VI` or equivalent) must be accessible from the main interface (header/navigation) on Desktop, Tablet, and Mobile.
4. **Persistence Across Visits:** Once a user selects a language, that preference is remembered locally across visits and always takes precedence over browser defaults.
5. **In-Place Switching:** Switching languages must update all visible UI text immediately without discarding active Photobooth captures, Creative Studio edits, or Postcard drafts.
6. **Brand Name Integrity:** **NOELW4ANG** must **never** be translated, localized, or altered in either language.

---

## 3. Content & Tone Strategy

### English (`en`)
- **Tone:** Warm, polished, inviting, and lightly playful—evoking a boutique holiday studio.
- **Style:** Concise action labels, clear instructions, and comforting privacy/error copy.

### Vietnamese (`vi`)
- **Tone:** Natural, native, warm, and emotionally resonant—avoiding stiff, literal, or machine-translated phrasing.
- **Style:** Use natural Vietnamese holiday vocabulary (e.g., *Giáng Sinh*, *kỷ niệm*, *thiệp chúc mừng*, *khung ảnh*) while keeping UI controls crisp and scannable.
- **Typography & Diacritics:** All selected display and body typefaces must fully and cleanly support Vietnamese diacritics without fallback-font mismatches or clipped accents.

---

## 4. Layout & Design Resilience

- **Text Expansion:** Vietnamese labels and instructions can be slightly wider than English equivalents. Buttons, navigation items, tabs, and modal headers must be designed with flexible spacing and wrapping rules so neither language clips or breaks layout alignment.
- **Bilingual Creative Assets:** Postcard templates, frame titles, and optional greeting presets must feel authentic in both `en` and `vi`.

---

## 5. Unresolved Decision (To Confirm Before Phase 01)

- **First-Visit Browser Locale Detection:** Should a first-time visitor whose browser is set to Vietnamese (`vi`) automatically land on Vietnamese (`vi`), or should *all* first-time visitors land on English (`en`) until they use the language switcher?
  - *Recommendation:* Default to **English (`en`)** as the primary baseline unless browser locale explicitly starts with `vi` (optional initial preference), while keeping the language switcher prominent in the top bar so switching takes one tap.
