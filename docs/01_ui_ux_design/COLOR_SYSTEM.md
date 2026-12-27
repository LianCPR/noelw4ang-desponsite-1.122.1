# NOELW4ANG — Color System

## 1. Color Philosophy

The NOELW4ANG palette is anchored in **Warm Cream** for visual breathing room, paired with disciplined **Burgundy Red**, **Forest Green**, **Champagne Gold**, and **Warm Brown**. Colors are intentionally softened from raw digital primaries so they feel tactile, editorial, and gentle on the eyes—while maintaining **WCAG 2.2 AA** contrast.

---

## 2. Primary & Secondary Palette

### 2.1 Primary Colors

| Token Name | Swatch / Role | HEX | Usage Guidelines |
| :--- | :--- | :--- | :--- |
| **Warm Cream** (`cream-100`) | Primary Canvas Background | `#FAF5EC` | Main page background; provides generous warm breathing room |
| **Warm Ivory** (`cream-50`) | Elevated Card / Paper Surface | `#FFFDF9` | Photo cards, modals, postcard paper, clean studio panels |
| **Soft Linen** (`cream-200`) | Subtle Secondary Surface | `#F2E9DA` | Recessed toolbars, hover fills, secondary containers |
| **Burgundy Red** (`burgundy-600`) | Primary Brand Accent & CTA | `#7A1F2B` | Primary action buttons, active highlights, festive focal accents |
| **Burgundy Deep** (`burgundy-700`) | Primary Hover / Active | `#5E1520` | Hover/pressed state for primary CTAs; high-contrast accent |
| **Forest Green** (`forest-700`) | Secondary Brand Anchor | `#1F4232` | Secondary CTAs, trust badges, nature-inspired section accents |
| **Forest Deep** (`forest-800`) | Secondary Hover / Dark Surface | `#163024` | Hover state for Forest Green actions; dark-mode/Midnight accents |

### 2.2 Secondary Colors

| Token Name | Swatch / Role | HEX | Usage Guidelines |
| :--- | :--- | :--- | :--- |
| **Champagne Gold** (`gold-400`) | Festive Highlight & Ornament | `#C9A461` | Hairline borders, icons, badges, star accents, focus-ring pairing |
| **Champagne Soft** (`gold-100`) | Subtle Gold Tint | `#F5ECD9` | Selected item tint, warm badge backgrounds |
| **Warm Brown** (`brown-900`) | Primary Ink / Text | `#2E1F16` | Headlines and primary body copy (never harsh `#000000`) |
| **Warm Brown Muted** (`brown-600`) | Secondary Text | `#6B5446` | Captions, helper text, metadata, inactive tab labels |
| **Warm Taupe** (`brown-300`) | Subtle Borders & Dividers | `#D8CBB8` | Card hairlines, input borders, section dividers |

---

## 3. Interactive States & Semantic Colors

### 3.1 Interactive States
- **Primary Button:** Default `#7A1F2B` (text `#FFFDF9`) → Hover `#5E1520` → Active `#4A1019` → Disabled `#D8CBB8` (text `#8C7768`).
- **Secondary Button:** Default `#1F4232` (text `#FFFDF9`) → Hover `#163024` → Active `#0F2219`.
- **Outline / Tertiary Button:** Transparent / `#FAF5EC` fill with `#D8CBB8` border and `#2E1F16` text → Hover `#F2E9DA` fill with `#7A1F2B` border.
- **Focus Ring:** `2px` solid `#7A1F2B` or `#1F4232` with `2px` `#FFFDF9` offset (ensuring ≥ 3:1 non-text contrast against any surface).

### 3.2 Semantic Colors (Harmonized with Cozy Christmas)

| Semantic Role | HEX | Surface Tint | Usage |
| :--- | :--- | :--- | :--- |
| **Success** | `#235C3F` | `#E6F2EB` | Export complete, saved to Christmas Memories, camera ready |
| **Warning** | `#9E6614` | `#FBF2E1` | Local storage nearing capacity, low-light/permission reminder |
| **Error / Destructive** | `#A62633` | `#FCEAED` | Delete confirmation, camera blocked, export failure |
| **Info** | `#2E5266` | `#E8F0F4` | Helpful tips, local-only privacy notices, storage explanations |

---

## 4. Light & Dark Contrast Considerations

- **Default Light Mode (Warm Cream `#FAF5EC`):**
  - `#2E1F16` on `#FAF5EC` provides > 12:1 contrast (AAA).
  - `#6B5446` on `#FAF5EC` provides > 5.7:1 contrast (AA).
  - `#FFFDF9` on `#7A1F2B` (Burgundy) provides > 7.5:1 contrast (AAA).
  - `#FFFDF9` on `#1F4232` (Forest) provides > 9.5:1 contrast (AAA).
- **Dark / Immersive Capture & Midnight Contexts (`#18120E` Espresso / `#163024` Forest Deep):**
  - Used selectively for the **Photobooth** live camera stage (so the user's face/scene stands out cleanly) and the **Midnight Christmas** preview context.
  - Text on dark surfaces uses `#FAF5EC` (Warm Cream) and `#E5D9C5` for ≥ 10:1 contrast; Champagne Gold accents use `#DFBE7F` for AA readability on dark surfaces.
- **Never** place `#C9A461` (Champagne Gold) body text directly on `#FAF5EC` (Warm Cream)—use Champagne Gold only for decorative hairlines, large icons, or paired with `#2E1F16` text.
