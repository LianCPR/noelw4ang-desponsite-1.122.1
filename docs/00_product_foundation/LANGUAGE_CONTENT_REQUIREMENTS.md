# NOELW4ANG — Language Content Requirements

## 1. Purpose

This document defines the complete translation scope, terminology standards, and quality benchmarks for **English (`en`)** and **Vietnamese (`vi`)** across **NOELW4ANG**. Every user-facing string must be accounted for in both languages before any release.

---

## 2. Complete Translation Scope

All user-facing content across all seven modules and system states must support both `en` and `vi`:

| Area | Required Bilingual Content (`en` & `vi`) |
| :--- | :--- |
| **Navigation & Chrome** | Module names, menu items, breadcrumbs/back buttons, language switcher labels, footer notes |
| **Landing Page (Home)** | Hero headline, *"Make Your Christmas Memories"* / Vietnamese equivalent tagline, feature introductions, collection highlights, primary CTAs |
| **Buttons & Controls** | Action verbs (Capture, Retake, Save, Export, Download, Share, Delete, Cancel, Reset), format selectors (Single, 2/3/4/6-photo strip) |
| **Photobooth Instructions** | Pre-capture tips, countdown indicators, strip progress indicators (e.g., *"Photo 2 of 4"*), camera switch labels |
| **Camera Permission Messages** | Pre-permission explanation, "How to enable camera" recovery steps, fallback upload prompt |
| **Error & Success Messages** | Export complete, saved to Memories, storage nearly full, camera disconnected, upload unsupported format |
| **Creative Studio (Photo Editor)** | Tool tabs (Frames, Filters, Stickers, Text, Background, Layout), adjustment labels, font style names, placeholder caption text |
| **Frames & Filters** | Collection names, individual frame names, mood descriptions, filter names |
| **Christmas Memories** | Album headers, local-storage notice, caption placeholders, date formatting, delete confirmations |
| **Postcard Studio** | Template names, recipient/sender/message placeholders, decorative element labels, bilingual greeting presets |
| **Export & Sharing** | Format descriptions (PNG vs. JPEG), quality/size notes, native share prompts, download confirmations |
| **Empty States** | Empty Memories album invitation, no-results or no-selection prompts |
| **Accessibility Labels** | Screen-reader labels (`aria-label`), icon button descriptions, image alt text, live-region countdown/status announcements |

---

## 3. Terminology & Consistency Table

To maintain consistent terminology across all modules, the following core terms are standardized (exact phrasing may be refined by copywriters in later phases, provided meaning and tone remain consistent):

| Concept | English (`en`) | Vietnamese (`vi`) | Notes |
| :--- | :--- | :--- | :--- |
| **Brand Name** | `NOELW4ANG` | `NOELW4ANG` | **Never translate or modify** |
| **Photobooth** | Photobooth | Photobooth / Buồng chụp ảnh | *Photobooth* is widely understood in Vietnamese; pair with natural context |
| **Creative Studio** | Creative Studio | Studio Sáng Tạo | Warm, inviting creative space |
| **Frames Gallery** | Frames Gallery | Thư Viện Khung Ảnh | Structured frame collection |
| **Christmas Memories** | Christmas Memories | Kỷ Niệm Giáng Sinh | Personal local album |
| **Postcard Studio** | Postcard Studio | Studio Thiệp Giáng Sinh | Greeting card maker |
| **Export & Share** | Export & Share | Xuất & Chia Sẻ | Download and native share |
| **Photo Strip** | Photo Strip | Dải Ảnh | 2, 3, 4, or 6-photo strip |
| **Retake** | Retake | Chụp lại | Re-capture a shot |
| **Classic Christmas** | Classic Christmas | Giáng Sinh Cổ Điển | Frame theme 1 |
| **Vintage Film** | Vintage Film | Phim Cổ Điển | Frame theme 2 |
| **Snowy Dream** | Snowy Dream | Giấc Mơ Tuyết Trắng | Frame theme 3 |
| **Cozy Winter** | Cozy Winter | Mùa Đông Ấm Áp | Frame theme 4 |
| **Pink Christmas** | Pink Christmas | Giáng Sinh Hồng | Frame theme 5 |
| **Midnight Christmas** | Midnight Christmas | Đêm Giáng Sinh | Frame theme 6 |

---

## 4. Content Quality Checklist

Before any copy is approved for UI implementation:
1. **Naturalness:** Does the Vietnamese read like it was originally written by a native speaker, not translated word-for-word?
2. **Consistency:** Are module names, actions, and frame titles identical wherever they appear?
3. **Functional Parity:** Do both languages convey the exact same instructions, warnings (especially privacy and storage limits), and capabilities?
4. **No Untranslated Leaks:** Are all tooltips, error messages, empty states, and accessibility labels localized?
5. **Brand Preservation:** Is `NOELW4ANG` spelled and styled identically in both languages?
