# Photobooth Layouts

## Files

- `src/features/photobooth/domain/photobooth.layouts.ts`
- `src/features/photobooth/components/LayoutSelector.tsx`
- `src/features/photobooth/services/PhotoStripRenderer.ts`

## P0 Layouts Implemented

All five layouts use 4:3 photo slots and warm paper-inspired colors. Free Collage is **not** implemented.

| ID | Label | Photos | Grid | Canvas (px) | Exported at 1920 cap | Padding | Gap | Footer |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `1` | Single | 1 | 1 × 1 | 1200 × 1052 | 1200 × 1052 | 64 | 0 | 120 |
| `2` | 2-Strip | 2 | 1 col × 2 rows | 800 × 1300 | 800 × 1300 | 48 | 28 | 120 |
| `3` | 3-Strip | 3 | 1 col × 3 rows | 760 × 1768 | 760 × 1768 | 44 | 24 | 120 |
| `4` | 4-Strip | 4 | 1 col × 4 rows | 720 × 2186 | 632 × 1920 | 40 | 22 | 120 |
| `6` | 6-Strip | 6 | 2 cols × 3 rows | 1200 × 1479 | 1200 × 1479 | 48 | 24 | 120 |

Each canvas is sized so the slot grid, padding, gaps, and footer fit exactly with every slot at 4:3. Layout 4 is the only layout taller than 1920px; it is scaled down by the default renderer cap.

## Composition Rules

- Slot aspect ratio: `4 / 3` (width / height).
- Columns and rows determine slot order left-to-right, top-to-bottom.
- Slot corner radius: 8px.
- Slot border: 2px in the layout border color.
- Outer paper border: 4px stroked 12px inside the canvas edge.
- Footer: 120px high.
  - Brand label centered in the layout accent color, 28px Archivo semibold (Segoe UI fallback).
  - Date stamp centered below in the layout text color, 18px Archivo semibold, uppercase.
- Background: `#FFFDF9` warm cream paper.
- Border: `#D8CBB8` for layouts 1, 2, 3, 4; `#C9A461` champagne gold for layout 6.
- Accent: `#7A1F2B` burgundy for layouts 1, 2, 4; `#1F4232` forest green for layouts 3 and 6.
- Text: `#2E1F16` warm brown.

## Image Fit

The renderer uses a cover crop. It computes the source and target ratios, crops the longer source dimension around the center, and draws into the slot. This prevents stretching and keeps every photo at 4:3.

## Layout Selector

- Shows all five P0 layouts with localized names and photo counts.
- Uses `aria-pressed` for the selected layout.
- Layout changes are locked while photos exist, a capture is running, or a countdown is active.
- When locked, a disabled reason is rendered below the buttons.

## Tests

- `src/test/photoboothUi.test.tsx` verifies all five layout buttons, selection state, selection callback, and locked behavior.
- `src/test/photoboothEngine.test.ts` renders all five layouts, checks exact output sizes and the 1920px cap, and verifies the renderer rejects insufficient photo counts.
- E2E tests select 2-Strip and Single layouts and verify the capture label updates to the correct photo count.
