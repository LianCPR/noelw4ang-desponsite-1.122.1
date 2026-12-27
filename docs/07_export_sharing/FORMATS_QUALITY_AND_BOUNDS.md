# Formats, Quality and Size Bounds

- PNG, JPEG (`.jpg`), WebP. A format is offered only if the browser really encodes that MIME type. There is no silent conversion.
- Quality (50–100%, default 92%) applies to JPEG and WebP.
- Size presets: Full (the approved bound), Medium (1600 px), Small (1080 px). Photos and stored compositions are never enlarged. Scrapbook pages are vector drawings rendered at the target size.
- JPEG is composited on white.

## Approved bound (read only)

`APP_CONFIG.exportBounds`: 2400 px desktop, 1920 px below 768 px width. Phase 07 did not modify it.

Photobooth working masters can be up to 4096 px, so their exports are scaled down to the bound.

## Pending decisions

- **AUDIT-04** (export resolution): unresolved; the existing values are used.
- **OPEN-04** (print-ready export): not implemented.
