# Persistence and Export

## IndexedDB (`noelw4ang_db`, version 3)

| Version | Change |
| --- | --- |
| 1 | `photos`, `memories`, `albums`, `drafts` |
| 2 | adds `scrapbooks`, `postcards` |
| 3 | adds `frames` |

Upgrades are additive. A photo is deleted with a memory only when nothing else (memory, album, scrapbook, postcard, framed photo, draft) references it. Export history is metadata in `localStorage`.

## Export Center sources

Library photos, Photobooth compositions and strips, postcards, framed photos, scrapbook pages, albums and memories. All use one pipeline (`features/export/services`).

## Formats and sizes

PNG, JPEG, WebP, offered only when the browser really encodes them. Long edge is at most 2400 px on desktop and 1920 px below 768 px width (`APP_CONFIG.exportBounds`, unchanged, AUDIT-04 pending). Single photos and stored compositions are never enlarged. Postcards, frames and scrapbooks are drawn at the chosen size, so a small source photo inside them can be scaled up. JPEG and WebP quality applies only to those formats. No print-ready export (OPEN-04).

## Localization

i18next, 11 namespaces, 700 keys, identical key sets in EN and VI. A test checks that statically referenced keys exist; keys built from variables are not covered by it. User text is drawn unchanged.
