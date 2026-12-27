> **HISTORICAL: state at the end of that phase. Postcards, Frames and their export were added afterwards.** See `docs/08_release/`.

# Phase 06 Status: Christmas Memories & Postcard Studio

**Status: NOT COMPLETE.** Memories, Albums and Scrapbook are implemented. Postcard Studio is not.

| Area | State |
| --- | --- |
| Memories dashboard (featured, collections, recent, favorites, albums, scrapbooks, search and filters) | Done |
| Memory create / edit / favorite / cover / add and remove photos / delete with confirmation | Done |
| Albums (create, rename, cover, add, remove, reorder, delete) | Done |
| Scrapbook (4 layouts, 4 papers, captions, decorations, reorder, autosave, preview) | Done, one page per scrapbook |
| Local photo import (JPEG, PNG, WebP up to 30 MB) | Done |
| IndexedDB schema v2 (`scrapbooks`, `postcards`) | Done |
| Postcard templates, editor, renderer, gallery | **Not started**. Only the data model and repository methods exist. `/postcards` is still the placeholder. |
| "Make a postcard" link on a memory | Present, but it leads to the placeholder page |

## Not done

- Postcard Studio (the six concepts, editor, persistence UI, final composition).
- Multi-page scrapbooks and drag gestures (reordering uses buttons).
- Component tests for the Memories dialogs.

See `MEMORY_ALBUM_SCRAPBOOK.md` and `PERSISTENCE_AND_MIGRATION.md`.
