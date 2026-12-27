/**
 * Photobooth image-quality profile.
 *
 * These values are specific to the Photobooth working masters (originals and the
 * composed strip kept in local storage). They are intentionally separate from
 * `APP_CONFIG.exportBounds`, which belongs to the Export module and is covered by
 * the still-pending decision AUDIT-04.
 */
export const PHOTOBOOTH_QUALITY = {
  /** Preferred camera stream size. The browser picks the closest supported mode. */
  streamIdealWidth: 1920,
  streamIdealHeight: 1080,
  streamIdealFrameRate: 30,
  /** Aspect ratio shared by every layout slot and by the live viewfinder (width / height). */
  captureAspectRatio: 4 / 3,
  /** Long-edge cap for a captured original (pixels). */
  captureMaxLongEdge: 2560,
  /** Encoder quality for captured originals (0..1). */
  captureEncoderQuality: 0.95,
  /** Encoder quality for thumbnails (0..1). */
  thumbnailEncoderQuality: 0.85,
  /** Strip render multiplier applied to each layout's design size. */
  stripRenderScale: 2,
  /** Safety caps so mobile browsers never hit canvas limits (iOS ~16.7 MP). */
  stripMaxLongEdge: 4096,
  stripMaxPixels: 14_000_000,
} as const;
