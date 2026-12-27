# NOELW4ANG — Visual Identity & Art Direction

## 1. Visual Identity Overview

**NOELW4ANG** (*never translated or altered*) pairs editorial holiday warmth with analog photobooth nostalgia. The art direction avoids generic Christmas clipart in favor of tactile stationery, film-lab precision, and quiet festive magic.

---

## 2. Visual Materials & Surface Language

### 2.1 Paper Textures
- **Use:** Subtle, low-contrast warm paper grain on primary backgrounds (`Warm Cream`) and Postcard Studio / Christmas Memories surfaces to evoke heavy archival cardstock.
- **Guardrail:** Opacity must remain ultra-subtle (`2%–4%` texture overlay or fine SVG noise) so text legibility, photo clarity, and performance on mobile devices are never compromised.

### 2.2 Film Grain & Analog Accents
- **Use:** Reserved for the **Vintage Film** frame theme, selected analog filters, and subtle decorative strip borders (sprocket-inspired notches, timestamp-style captions).
- **Guardrail:** Never apply heavy grain over UI chrome or interactive controls.

### 2.3 Polaroid & Photo Card Effects
- **Use:** Crisp Warm White / Ivory inner borders (`#FFFDF9`), balanced bottom margins for captions, and gentle elevation shadows when hovering or selecting cards in Frames Gallery and Christmas Memories.
- **Guardrail:** Keep photo corners sharp or subtly rounded (`2px–4px` inside a `12px–16px` outer card) to preserve an authentic print feel.

### 2.4 Soft Shadows
- **Use:** Warm-tinted, diffused shadows derived from Warm Brown (`rgba(61, 43, 31, ...)`) rather than harsh pure black. Creates natural paper-on-desk depth.

### 2.5 Christmas Decorations & Decorative Illustrations
- **Use:** Fine-line botanical illustrations (holly, pine, starlight, wax seals, postage stamps, ribbon dividers) rendered in **Champagne Gold**, **Forest Green**, or **Burgundy Red** at restrained scale.
- **Guardrail:** Decorations act as framing accents in section headers, empty states, and postcard stamps—never floating over active editing areas.

### 2.6 Snow Effects
- **Use:** Optional, ultra-light ambient snowfall on the **Home** hero and celebratory export completion moments.
- **Guardrail:** Low particle count, soft opacity, strictly `pointer-events: none`, and **automatically disabled** when `prefers-reduced-motion: reduce` is active. Never render falling snow over the Photobooth live camera or Creative Studio canvas.

### 2.7 Warm Lighting
- **Use:** Soft radial ambient warmth (gentle Champagne Gold / candlelit glow) behind hero focal points or active shutter/countdown states.
- **Guardrail:** Subtle gradients only; avoid heavy blur/glassmorphism stacks that degrade mobile GPU performance.

### 2.8 Photo Borders & Background Patterns
- **Photo Borders:** Clean, purposeful borders tailored to each of the 6 confirmed themes (*Classic Christmas, Vintage Film, Snowy Dream, Cozy Winter, Pink Christmas, Midnight Christmas*).
- **Background Patterns:** Subtle micro-patterns (pin-dot, fine tartan hairline, faint starlight) used inside Creative Studio backgrounds and Postcard Studio backs/frames—never as busy full-page wallpapers.

---

## 3. Art Direction for the Six Signature Frame Themes

| Theme (`en` / `vi`) | Visual Mood | Palette & Material Cues |
| :--- | :--- | :--- |
| **Classic Christmas** / *Giáng Sinh Cổ Điển* | Timeless, warm, heirloom | Ivory cardstock, Burgundy & Forest hairlines, Champagne Gold corner motifs |
| **Vintage Film** / *Phim Cổ Điển* | Analog, nostalgic, candid | Warm off-white/charcoal film border, subtle sprocket marks, warm mono date stamp |
| **Snowy Dream** / *Giấc Mơ Tuyết Trắng* | Airy, serene, frosted | Crisp snow-white border, soft silver-blue/gold frost accents, delicate snowflakes |
| **Cozy Winter** / *Mùa Đông Ấm Áp* | Tactile, cabin-warm, comforting | Oatmeal/cocoa tones, subtle knit/linen texture, warm brown serif captions |
| **Pink Christmas** / *Giáng Sinh Hồng* | Playful, modern, romantic | Soft blush cream, dusty rose accents, champagne gold stars |
| **Midnight Christmas** / *Đêm Giáng Sinh* | Elevated, starry, dramatic | Deep forest-midnight / espresso surface, metallic Champagne Gold linework |
