# Postcard Studio and Frames

## Rendering

Designs are data: lists of drawing operations in relative units plus photo and text regions (`features/shared/artwork/draw.ts`, `features/postcards/templates.ts`, `features/frames/frames.ts`). `drawPostcard` and `drawFrame` are used for gallery previews, the editor, saved thumbnails and export. Text shrinks to fit; if it still does not fit, the editor says so.

## Documents

- `PostcardRecord`: template, background, orientation (2:3 or 3:2), photo reference and crop, greeting, to, message, from, alignment, typeface, color, ornaments on/off, up to three stickers.
- `FrameRecord`: design, shape (4:5, 1:1, 5:4), photo reference and crop, caption.

Only photo ids are stored. Source photos are never modified or copied. Editors autosave after 400 ms and flush when closed or hidden.

## Limits

- Six postcard designs and six frames; frames are grouped into three collections.
- Photos come from the local library or a file import. A finished photo strip cannot be placed into a postcard yet.
- Adjustments are zoom and pan (no rotation or free crop).
- Sticker positions are fixed. There is no date stamp on the Vintage Film design.
- Square (1:1) postcards are not offered (OPEN-03).
