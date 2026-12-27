# Memories, Albums and Scrapbook

## Layers

- Domain: `src/domain/models/creative.ts`, `normalize.ts`.
- Application: `features/memories/services/` (`memoryService`, `albumService`, `memoryQuery`, `photoReferences`) and `features/scrapbook/services/`.
- Presentation: `features/memories/`, `features/scrapbook/`.

Routes: `/memories`, `/memories/albums/:albumId`, `/memories/scrapbooks/:scrapbookId`.

## Memories

`previewKind` states what `renderedPreviewBlob` holds. Absent (every Phase 05 record) means a composed image such as a Photobooth strip, which is never overwritten. `"cover"` is used only for memories created from library photos.

Search covers titles and captions and ignores case and Vietnamese diacritics.

## Albums

Albums hold ordered photo ids. Photo blobs are stored once, in `photos`. A small copy of the cover thumbnail is kept on the album so galleries need no lookups. Deleting an album keeps every photo and unassigns its memories.

## Deleting memories

Only photos that no other memory, album, scrapbook, postcard or draft references are deleted, and the confirmation dialog states how many. Removing a photo from a memory or album never deletes the photo record.

## Scrapbook

Every scrapbook stores four slots. A layout shows the first three or four, so switching layouts never discards a photo or caption. The preview and the saved thumbnail use the same renderer. Edits autosave after 400 ms and are flushed when the editor unmounts or the tab is hidden. A refresh within that window can lose the last keystrokes.

Fonts come from the Google Fonts request in `index.html`. The renderer loads the Vietnamese subset before drawing and falls back to a system font when the web font is unavailable.
