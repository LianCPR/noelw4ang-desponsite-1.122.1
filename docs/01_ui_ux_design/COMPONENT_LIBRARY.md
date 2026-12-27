# NOELW4ANG — Component Library Specification

## 1. Overview

Every component in **NOELW4ANG** is built from the tokens in [DESIGN_TOKENS.md](file:///h:/noelw4ang/docs/01_ui_ux_design/DESIGN_TOKENS.md), accommodates both **English (`en`)** and **Vietnamese (`vi`)** text lengths, and meets **WCAG 2.2 AA** touch and keyboard standards.

---

## 2. Navigation Components

### 2.1 Header & Desktop Navigation
- **Purpose:** Persistent top anchor providing brand identity, primary module links, and language switching.
- **Anatomy:** Left: `NOELW4ANG` wordmark (links to Home); Center: 5 primary links (`Photobooth`, `Creative Studio`, `Frames`, `Postcards`, `Memories`); Right: `EN / VI` Language Switcher.
- **Variants:** Standard Warm Cream (`#FAF5EC`) bar; Compact Stage bar (dark `#18120E` in Photobooth capture mode).
- **States:** Default, Hover (underline/tint), Active route (Burgundy indicator), Focus-visible.
- **Responsive:** Full horizontal links on `≥ 1024px`; collapses center links into Mobile Navigation below `1024px` while keeping `NOELW4ANG` and Language Switcher visible.
- **Accessibility:** `<header>` + `<nav aria-label="Main navigation">`, `aria-current="page"` on active item, skip-to-content link as first focusable element.

### 2.2 Mobile Navigation (Bottom Bar + Drawer)
- **Purpose:** Thumb-friendly primary navigation on Mobile (`< 768px`) and Tablet (`768px–1023px`).
- **Anatomy:** Fixed bottom bar with 5 concise icon+label destinations (`Home`, `Booth`, `Studio`, `Frames`, `More/Memories`) + slide-up sheet for secondary links (`Postcards`, `Export`, `Privacy`).
- **States:** Default, Active (Burgundy icon + bold label), Focus-visible.
- **Responsive:** Shown `< 1024px`; hidden on Desktop; respects safe-area insets.
- **Accessibility:** `48px` minimum tap height per item; never rely on color alone for active state (pair with filled icon + label weight).

### 2.3 Language Switcher (`EN | VI`)
- **Purpose:** Instant, in-place switching between English (`en`) and Vietnamese (`vi`) without losing active creative work.
- **Anatomy:** Segmented pill (`EN` / `VI`) with globe icon and active pill highlight.
- **States:** `en` active, `vi` active, Hover, Focus-visible.
- **Responsive:** Compact pill in top header across all viewports.
- **Accessibility:** `role="group"` with `aria-label` in current language; `aria-pressed` on active option; announces language change politely.

### 2.4 Footer
- **Purpose:** Warm closing anchor with tagline, quick module links, privacy-local reassurance, and language switcher.
- **Anatomy:** 3-column grid on Desktop (Brand/Tagline, Explore Modules, Privacy & Local Storage Note); stacked single-column on Mobile.
- **Accessibility:** Semantic `<footer>`, clear link contrast.

---

## 3. Button Components

All buttons enforce minimum `44px × 44px` touch targets (`48px` for primary mobile actions) and flexible width so Vietnamese labels never wrap awkwardly or clip.

| Variant | Purpose | Visual Style | States |
| :--- | :--- | :--- | :--- |
| **Primary** | Main screen action (Take Photo, Export, Save) | Solid Burgundy (`#7A1F2B`), `#FFFDF9` text, `12px` radius | Default, Hover, Active, Focus, Disabled, Loading (spinner + label) |
| **Secondary** | Supporting main action (Browse Frames, Upload Photo) | Solid Forest Green (`#1F4232`), `#FFFDF9` text | Default, Hover, Active, Focus, Disabled, Loading |
| **Tertiary / Outline** | Secondary tools (Retake, Cancel, Edit) | Transparent / Warm Cream, `1px` Taupe border, `#2E1F16` text | Default, Hover (`#F2E9DA`), Active, Focus, Disabled |
| **Icon Button** | Compact toolbar/modal actions (Flip Camera, Close, Undo) | `44px` square/circle, subtle surface or ghost | Default, Hover, Active, Focus, Disabled; **must** have `aria-label` |
| **Destructive** | Delete memory, Clear strip | Error Red (`#A62633`) or outlined `#A62633` | Default, Hover, Focus, Disabled; always triggers confirmation for irreversible actions |

---

## 4. Layout & Feedback Components

### 4.1 Containers, Sections & Grids
- **Anatomy:** Centered max-width containers (`1200px` desktop, `16px` mobile gutter), generous vertical section rhythm (`48px`–`96px`).
- **Grids:** 12-column Desktop, 8-column Tablet, 4-column Mobile.

### 4.2 Cards
- **Purpose:** Group templates, frames, memories, and home feature blocks.
- **Anatomy:** `#FFFDF9` surface, `1px` subtle border, `16px` radius, `--noel-shadow-sm` resting → `--noel-shadow-md` hover.
- **Accessibility:** Entire card clickable only when single-action; otherwise separate interactive buttons inside.

### 4.3 Modals & Drawers
- **Purpose:** Confirmations (delete memory), Export & Share flow, Frame detail preview, Mobile editing sheets.
- **Anatomy:** Centered Modal (`max-width: 560px`) on Desktop; Bottom Sheet Drawer (drag handle + scrollable body) on Mobile.
- **Accessibility:** Focus trap, `Esc` to close, return focus to trigger, `role="dialog"`, `aria-modal="true"`.

### 4.4 Feedback Components
- **Toast Notifications:** Top-right (Desktop) / top-center (Mobile) pill (`400` z-index), auto-dismiss `4s`, semantic icon + text (never color alone).
- **Tooltips:** Hover/focus helper for icon buttons on Desktop; replaced by visible labels or tap-hints on Mobile.
- **Dialogs:** Destructive delete confirmation and storage-limit warnings.
- **Loading Indicators & Skeletons:** Warm Linen (`#F2E9DA`) shimmer skeletons for galleries; spinner + bilingual status text for export rendering.
- **Empty States & Error States:** Warm illustration + clear headline + explanation + primary recovery CTA.

---

## 5. Creative Components

### 5.1 Photo Card & Photo Strip Preview
- **Purpose:** Display captured or saved photos/strips with authentic paper/film proportions.
- **Anatomy:** Outer frame border (matching active theme), inner photo slot(s) (`1`, `2`, `3`, `4`, or `6`), optional caption/date footer, hover/focus action overlay (`Edit`, `Export`, `Delete`).
- **States:** Empty slot, Populated, Selected (Champagne Gold + Burgundy ring), Loading.
- **Responsive:** Scales proportionally within viewport without cropping previewed content.

### 5.2 Frame Preview & Template Card
- **Purpose:** Showcase the 6 frame themes and Postcard templates in galleries and Studio selectors.
- **Anatomy:** Visual thumbnail + theme badge + bilingual title + short mood description + `"Use Frame"` / `"Dùng khung này"` action.
- **States:** Default, Hover, Selected (checkmark badge + bold border), Focus.

### 5.3 Filter Preview
- **Purpose:** Live thumbnail preview of festive/film filters applied to a sample or the user's active photo.
- **Anatomy:** Square/portrait mini-preview + filter name (`en`/`vi`).
- **States:** Default, Active (Burgundy ring + checkmark).

### 5.4 Sticker Item
- **Purpose:** Selectable decorative Christmas element in Creative Studio and Postcard Studio.
- **Anatomy:** Crisp SVG/vector preview inside a `56px × 56px` touch tile; on canvas, shows subtle selection bounding box with drag, resize, rotate, and delete handles.
- **Accessibility:** Keyboard-movable/deletable when selected on canvas, with `aria-label` describing each sticker.

### 5.5 Postcard Preview
- **Purpose:** Interactive greeting card preview combining placed photo, decorative stamps, and editable bilingual typography.
- **Anatomy:** Card canvas, photo dropzone/slot, editable text regions (To, Message, From), decorative stamp layer.
- **States:** Editing (dashed subtle guides around active text/photo), Clean Preview (guides hidden).
