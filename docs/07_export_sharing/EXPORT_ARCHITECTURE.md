> **HISTORICAL: state at the end of that phase. Postcards, Frames and their export were added afterwards.** See `docs/08_release/`.

# Export Architecture

All code is in `src/features/export/`. The route is `/export`.

| Responsibility | Module |
| --- | --- |
| Types, size rules | `domain/export.types.ts` |
| Listing and source preparation | `services/exportSources.ts` |
| Rendering | `services/ExportRenderer.ts` |
| Encoding and format detection | `services/formats.ts` |
| Orchestration, batch | `services/ExportService.ts` |
| Bounded concurrency | `services/ExportQueue.ts` |
| File names, ZIP, share and download | `services/filenames.ts`, `zip.ts`, `ShareService.ts` |
| UI orchestration | `hooks/useExportCenter.ts` |

Pipeline: validate, prepare source, render, encode, verify MIME type, release bitmaps and canvas. A PNG source that already fits the size bound is delivered unchanged.

## Sources

| Source | State |
| --- | --- |
| Library photos (Photobooth captures and imports) | Supported |
| Photobooth compositions (strips and single frames) | Supported |
| Albums and memories (all photos, in stored order) | Supported |
| Scrapbook pages | Supported |
| Postcards | **Not available**: Postcard Studio and its renderer do not exist yet |
| Frames | **Not available**: the Frames module does not exist yet |

Deep links: `/export?kind=photo|composition|scrapbook|album|memory&id=…&from=/path`. `from` accepts same-app paths only.
