# Persistence and Migration

`APP_CONFIG.dbVersion` is now **2**.

- v2 only creates the `scrapbooks` and `postcards` stores. No v1 record is rewritten or deleted.
- New fields on memories and albums are optional and completed with defaults when read (`normalize.ts`).
- IndexedDB runs the upgrade in one transaction, so an interrupted upgrade rolls back.
- A tab holding a connection closes it when another tab needs to upgrade. If an older tab blocks the upgrade for 8 seconds, start-up falls back to memory storage with the existing warning banner. Reloading after closing the old tab restores the data.

Tested with a real v1 database in `fake-indexeddb` (`src/test/phase06Data.test.ts`).
