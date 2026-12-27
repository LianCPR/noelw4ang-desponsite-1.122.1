# NOELW4ANG — Typography System

## 1. Typography Philosophy

NOELW4ANG typography blends **editorial holiday warmth** with **modern digital clarity**. Every selected typeface must provide **complete, native-quality Vietnamese diacritic support** (`ă, â, đ, ê, ô, ơ, ư` and all tone marks) alongside crisp English letterforms.

---

## 2. Font Stack & Licensing

All recommended fonts are open-source (SIL Open Font License) via Google Fonts for reliable web performance and zero licensing friction:

| Role | Primary Typeface | Fallback Stack | Character & Purpose |
| :--- | :--- | :--- | :--- |
| **Display & Headings** | **Archivo** (variable `400..700`) | `-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif` | Modern grotesque closest to Spotify Mix UI Title with full Vietnamese support; gives brand headings a confident streaming-era character |
| **Body & UI** | **Plus Jakarta Sans** (variable `400..700`) | `-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif` | Warm geometric sans whose lowercase `t` closely matches Circular; engineered for crisp Vietnamese + Latin legibility in dense UI, buttons, and forms |
| **Decorative / Postcard Script** | **Dancing Script** (variable `400..700`) | `Georgia, cursive` | Used selectively for postcard greetings, signature lines, scrapbook captions, and creative text stickers—never for body/UI |
| **Monospace / Film Stamp** | **Archivo** (uppercase + `tabular-nums`) | `-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif` | Reuses the display grotesque for Vintage Film date stamps, countdown numbers (tabular-nums), and strip frame counters; no separate mono family download needed |

> **Bilingual guardrail:** Figtree, DM Sans, Outfit, Poppins, and Urbanist are popular Circular/Spotify alternatives, but they ship without a Vietnamese subset on Google Fonts. They are intentionally excluded from the bilingual UI stack so Vietnamese diacritics never fall back to a different system typeface.

---

## 3. Type Scale & Hierarchy

Using a responsive fluid/stepped scale (`1rem = 16px` base):

| Token | Role | Desktop Size | Mobile Size | Weight | Line Height | Letter Spacing |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `text-display` | Hero Headline | `3.5rem` (`56px`) | `2.25rem` (`36px`) | `600` (SemiBold) | `1.12` | `-0.02em` |
| `text-h1` | Page Title | `2.5rem` (`40px`) | `1.875rem` (`30px`) | `600` | `1.18` | `-0.015em` |
| `text-h2` | Section Heading | `1.875rem` (`30px`) | `1.5rem` (`24px`) | `600` | `1.25` | `-0.01em` |
| `text-h3` | Card / Panel Title | `1.375rem` (`22px`) | `1.25rem` (`20px`) | `600` | `1.3` | `0em` |
| `text-body-lg` | Lead / Intro Copy | `1.125rem` (`18px`) | `1.0625rem` (`17px`) | `400` | `1.6` | `0em` |
| `text-body` | Default Body | `1rem` (`16px`) | `1rem` (`16px`) | `400` | `1.6` | `0em` |
| `text-ui` | Buttons, Tabs, Nav | `0.9375rem` (`15px`) | `0.9375rem` (`15px`) | `500`–`600` | `1.35` | `0.01em` |
| `text-caption` | Helper, Dates, Metadata | `0.8125rem` (`13px`) | `0.8125rem` (`13px`) | `400`–`500` | `1.45` | `0.01em` |
| `text-micro` | Badges, Eyebrows | `0.75rem` (`12px`) | `0.75rem` (`12px`) | `600` | `1.3` | `0.06em` *(uppercase)* |

---

## 4. Bilingual Typography Guardrails (`en` & `vi`)

1. **Line Height Buffer:** Vietnamese stacked diacritics (e.g., `ế, ồ, ử, ậ`) require generous vertical clearance. Display headings must never drop below `1.12` line-height, and UI buttons must maintain at least `1.35` line-height so top/bottom accents are never clipped by `overflow: hidden`.
2. **Uppercase Caution:** When applying uppercase styling (`text-micro` eyebrows or badges), ensure Vietnamese diacritics remain legible and never clip ascenders.
3. **Brand Name:** `NOELW4ANG` is always set in uppercase display sans (Archivo) or semibold UI tracking (`+0.04em`), identical in both English and Vietnamese.
4. **Creative Studio Fonts:** All user-selectable text fonts in Creative Studio and Postcard Studio must be vetted for full Vietnamese character coverage so Vietnamese users never see broken fallback boxes.
