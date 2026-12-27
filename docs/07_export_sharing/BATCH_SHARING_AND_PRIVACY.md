# Batch, Sharing, Naming, History and Privacy

## Batch

One item at a time on phones, two elsewhere. One failure never discards finished files. Retry keeps the same file names. Cancel stops queued items; an item already encoding finishes that step and is then discarded. Multiple files can be downloaded as one ZIP (stored, not recompressed; 4 GB limit).

## Sharing

The native share sheet is used only on a button press and only when `navigator.canShare` accepts the files. Otherwise the Share buttons are hidden and Download is offered. Dismissing the sheet is treated as a cancellation. **Tested only with a simulated `navigator.share`, not on a real device.**

## File names

`christmas-<source>[-<title>]-NNN.<ext>`, ASCII only, Vietnamese diacritics folded, unique within a batch. A second export can produce the same names; the browser then decides how to avoid overwriting.

## History

Up to 50 entries of metadata in `localStorage` (`noelw4ang-export-history`), no image data. It is a log, not a way to recover files. Clearing it affects no project or file.

## Privacy

Everything runs in the browser and nothing is uploaded. Exported images are re-encoded from canvas, or are PNGs that were produced by canvas, so no camera metadata is added. Object URLs are revoked. The page itself still loads Google Fonts from Google.
