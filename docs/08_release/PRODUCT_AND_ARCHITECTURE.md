# Product and Architecture Overview

NOELW4ANG is a local-first, bilingual (EN/VI) Christmas creative web app. No account, no backend, no photo upload. The product-direction name "CHRISTMAS WONDERLAND" is still undecided (AUDIT-01).

## Modules

| Module | Route(s) | State |
| --- | --- | --- |
| Home | `/` | Implemented |
| Photobooth | `/photobooth` | Implemented |
| **Creative Studio** | `/studio` | **Not implemented (placeholder page)** |
| Frames | `/frames`, `/frames/:frameId` | Implemented |
| Memories, Albums, Scrapbook | `/memories`, `/memories/albums/:albumId`, `/memories/scrapbooks/:scrapbookId` | Implemented |
| Postcard Studio | `/postcards`, `/postcards/:postcardId` | Implemented |
| Export Center | `/export` | Implemented |

## Layers

Presentation (`features/*`, `components`) → Application (feature services and hooks, Zustand stores) → Domain (`domain/`) ← Infrastructure (`infrastructure/`: IndexedDB with an in-memory fallback).

Data pages mount only after storage is ready (`app/router/StorageGate.tsx`). Before this, a direct visit could read a temporary empty store and report a saved item as missing.
