# NOELW4ANG — Screen-by-Screen UI Specifications

## 1. Home (`/`)

### Visual Hierarchy & Section Composition
1. **Top Navigation Bar:** `NOELW4ANG` wordmark, 5 module links, `EN | VI` switcher.
2. **Hero Section:**
   - Warm Cream (`#FAF5EC`) canvas with subtle ambient Champagne Gold glow and optional low-density snow (disabled on reduced motion).
   - Editorial serif headline: *"Make Your Christmas Memories."* (`en`) / *"Lưu Giữ Kỷ Niệm Giáng Sinh Của Bạn."* (`vi`).
   - Concise subtitle explaining zero-login photobooth, creative studio, and postcards.
   - **Primary CTA:** `Start Photobooth` (Burgundy) + **Secondary CTA:** `Open Creative Studio` (Forest Green).
   - **Hero Visual:** Tactile collage preview of a 4-photo strip, a Vintage Film snapshot, and a stamped Christmas postcard.
3. **Featured Photobooth Templates:** Horizontal/grid showcase of 1, 2, 3, 4, and 6-photo strip starters; clicking launches `/photobooth` pre-configured.
4. **Featured Frames Preview:** Curated preview of the 6 signature themes linking to **Frames Gallery** (`/frames`) or direct use.
5. **Creative Experiences Bento:** Clear cards introducing **Creative Studio** (filters, stickers, text) and **Postcard Studio** (holiday greetings).
6. **Christmas Memories Introduction:** Warm preview of the local scrapbook album with a reassuring *"Saved privately on your device"* badge.
7. **Footer:** Brand mark, module links, language switcher, and local-privacy note.

---

## 2. Photobooth (`/photobooth`)

### Stage Separation
Clearly separate **Live Camera Mode** (dark Warm Espresso `#18120E` stage so the camera feed is hero) from **Post-Capture Review** (Warm Cream `#FAF5EC` studio surface).

### Sub-Screens & Controls
1. **Camera Permission Screen:**
   - Friendly bilingual explanation before triggering the browser prompt: *"NOELW4ANG uses your camera locally—nothing is ever uploaded."*
   - Primary CTA: `Enable Camera` | Secondary fallback: `Upload Photos Instead` (routes to Creative Studio).
2. **Live Camera Preview & Controls:**
   - **Top Strip:** Exit/Home, active layout pill (`Single`, `2-Strip`, `3-Strip`, `4-Strip`, `6-Strip`), Camera Switch icon (when multiple cameras exist), Frame Pre-Select drawer toggle (`P1`).
   - **Center:** Crisp live video preview framed with subtle guide marks matching the chosen strip aspect.
   - **Countdown Overlay:** Large centered tabular numeral (`3`, `2`, `1`) with gentle scale/opacity pulse and warm ring.
   - **Capture Flash:** Brief soft Warm Ivory flash (`150ms`) on capture.
   - **Bottom Control Dock:** Strip progress thumbnails (showing filled vs. remaining slots) + generous Burgundy/Ivory **Shutter Button**.
3. **Multi-Photo Session & Retake:**
   - Between shots or at session end, user can tap any thumbnail slot to **Retake Shot** or tap **Restart Session**.
4. **Photo Review:**
   - Displays the assembled strip on Warm Cream.
   - Clear actions: **Customize in Studio** (Primary), **Save to Memories**, **Make Postcard**, **Export & Share**, or **Retake**.
5. **Upload Fallback:**
   - Always accessible if camera is denied, blocked, or unavailable—never a dead end.

---

## 3. Creative Studio (`/studio`)

### Layout Priority
The **Editing Canvas** occupies 65%–75% of the viewport; controls stay organized into one active tool category at a time to prevent overwhelm.

### Workspace Anatomy
- **Top Action Bar:** Back/Home, **Undo / Redo** (`P1`), **Save to Memories**, **Make Postcard**, **Export & Share** (Primary).
- **Center Canvas:** Interactive photo/strip preview supporting drag/pan, pinch/slider zoom, sticker placement, and live text editing. If opened empty, presents a warm **Upload Photo(s)** or **Take in Photobooth** prompt.
- **Tool Rail (Desktop Left / Mobile Bottom Tabs):**
  1. **Frames:** Browse and apply the 6 signature themes.
  2. **Filters:** Live-preview festive & film filters (*Warm Cocoa, Vintage 94, Frost, Golden Hour, Rosé*).
  3. **Stickers:** Curated Christmas SVG stickers (stars, holly, ribbons, stamps) with tap-to-add and on-canvas resize/rotate/delete.
  4. **Text:** Add captions with Vietnamese-safe fonts, color swatches (palette-locked), and alignment.
  5. **Background (`P1`):** Solid/textured Warm Cream, Forest, Burgundy, or Midnight backdrops.
  6. **Layout (`P1`):** Adjust strip spacing, border thickness, or slot arrangement.

---

## 4. Frames Gallery (`/frames`)

### Structure
- **Header & Filter Bar:** Category tabs/pills for all **6 confirmed themes**:
  1. *Classic Christmas* (`Giáng Sinh Cổ Điển`)
  2. *Vintage Film* (`Phim Cổ Điển`)
  3. *Snowy Dream* (`Giấc Mơ Tuyết Trắng`)
  4. *Cozy Winter* (`Mùa Đông Ấm Áp`)
  5. *Pink Christmas* (`Giáng Sinh Hồng`)
  6. *Midnight Christmas* (`Đêm Giáng Sinh`)
  - Optional layout compatibility filter (`P1`: Single / Strip / Postcard).
- **Preview Cards Grid:** Responsive 3-col (Desktop), 2-col (Tablet), 1–2 col (Mobile) cards showing frame art, theme badge, bilingual title, and mood description.
- **Frame Detail Drawer/Modal:** Larger preview across strip formats + direct CTAs: **Use in Photobooth** and **Use in Creative Studio**.
- **Empty State:** Friendly reset filter prompt if a filter combination yields no frames.

---

## 5. Christmas Memories (`/memories`)

### Structure
- **Header & Storage Banner:**
  - Title + view toggle (`Grid` / `Scrapbook` `P1`).
  - Clear, reassuring **Local Storage Info Pill:** Explains memories are stored locally in this browser, shows approximate capacity status, and reminds users to download favorites for permanent backup.
- **Memory Gallery & Scrapbook Layouts:**
  - Polaroid/cardstock cards displaying saved strips, studio edits, and postcards with creation date and personal caption.
- **Memory Detail Modal:**
  - Full-size preview, editable **Personal Caption**, and actions: **Export / Download**, **Open in Creative Studio (`P1`)**, **Make Postcard (`P1`)**, and **Delete** (with confirmation dialog).
- **Empty State:** Warm illustrated empty album inviting the user to **Take First Photo** or **Create in Studio**.

---

## 6. Postcard Studio (`/postcards`)

### Structure
- **Template Gallery Strip/Drawer:** Selectable Cozy Christmas postcard templates aligned with the 6 themes.
- **Postcard Canvas:**
  - **Photo Placement Slot:** Import from Photobooth, Creative Studio, Christmas Memories, or device upload; pan/zoom to fit.
  - **Editable Text Regions:** *To / Gửi*, *Greeting Message / Lời chúc*, and *From / Từ*—with optional bilingual greeting presets (`P1`).
  - **Decorative Elements (`P1`):** Festive postage stamps, wax seals, and corner motifs.
  - *Note:* Exact postcard aspect ratio options (e.g., 4:6 portrait/landscape vs. square) are **Pending Stakeholder Confirmation** (see [UI_UX_DECISION_LOG.md](file:///h:/noelw4ang/docs/01_ui_ux_design/UI_UX_DECISION_LOG.md)).
- **Preview & Export:** Clean preview toggle (hides dashed edit guides) + **Save to Memories** and **Export & Share**.

---

## 7. Export & Share (Modal / `/export`)

### Structure
- **Final Crisp Preview:** Shows exact rendered output (strip, studio creation, or postcard) with dimensions.
- **Export Settings:**
  - Format selector: **PNG** (lossless, crisp graphics/text) or **JPEG** (smaller file size, photo-friendly).
- **Primary Actions:**
  - **Download Image** (Primary Burgundy button) → triggers device download + immediate success toast.
  - **Share (`P1`)** (Secondary Forest button, shown where browser/OS native share is supported).
  - **Save to Christmas Memories** (if not already saved).
- **Error Handling:** Clear bilingual message if rendering or download fails, with a one-tap retry.
