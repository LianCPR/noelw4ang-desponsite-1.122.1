export type PhotoSource = "camera" | "upload";

export type ProjectKind = "strip" | "single" | "postcard" | "collage";

export type StripLayout = "1" | "2" | "3" | "4" | "6" | "free";

export type FrameThemeId = "classic" | "vintage" | "snowy" | "cozy" | "pink" | "midnight";

export interface Transform2D {
  x: number;
  y: number;
  scale: number;
  rotation: number;
}

export interface PhotoSlot {
  slotId: string;
  photoAssetId: string | null;
  cropTransform: Transform2D;
}

export interface StickerLayer {
  id: string;
  stickerId: string;
  x: number;
  y: number;
  scale: number;
  rotation: number;
  zIndex: number;
}

export interface TextLayer {
  id: string;
  content: string;
  fontFamily: "display" | "sans" | "script" | "mono";
  color: string;
  fontSizeNorm: number;
  align: "left" | "center" | "right";
  x: number;
  y: number;
  rotation: number;
}

export interface PostcardMeta {
  templateId: string;
  aspect: "4:6" | "6:4" | "1:1";
  to: string;
  message: string;
  from: string;
}

export interface CreativeProject {
  id: string;
  kind: ProjectKind;
  layout: StripLayout;
  frameId: string;
  filterId: string;
  backgroundId: string;
  slots: PhotoSlot[];
  stickers: StickerLayer[];
  texts: TextLayer[];
  postcard?: PostcardMeta;
  updatedAt: number;
}

export interface PhotoAssetRecord {
  id: string;
  originalBlob: Blob;
  thumbnailBlob: Blob;
  width: number;
  height: number;
  source: PhotoSource;
  createdAt: number;
}

export interface PhotoboothSessionMetadata {
  sessionId: string;
  layout: StripLayout;
  photoCount: number;
  capturedAt: number;
  mimeTypes: string[];
}

export interface MemoryItemRecord {
  id: string;
  title: string;
  caption: string;
  albumId?: string;
  /** Phase 06 (all optional so Phase 05 records stay valid): */
  favorite?: boolean;
  /**
   * What `renderedPreviewBlob` contains. Absent (every Phase 05 record) means a composed
   * image, such as a photo strip, which must never be overwritten. `"cover"` is used only
   * by memories the user created from library photos; their preview is a cover thumbnail.
   */
  previewKind?: "composition" | "cover";
  /** Ordered photo references. Derived from `projectSnapshot.slots` when absent. */
  photoIds?: string[];
  /** User-chosen cover photo. When absent the rendered preview is the cover. */
  coverPhotoId?: string;
  /** Small copy of the cover photo's thumbnail so galleries need no photo lookups. */
  coverThumbnailBlob?: Blob;
  projectSnapshot: CreativeProject;
  renderedPreviewBlob: Blob;
  createdAt: number;
  updatedAt: number;
  sessionMetadata?: PhotoboothSessionMetadata;
}

export interface AlbumRecord {
  id: string;
  name: string;
  description?: string;
  themeTag: FrameThemeId;
  createdAt: number;
  /** Phase 06 (optional so Phase 02-05 records stay valid): */
  updatedAt?: number;
  /** Ordered references to `photos` records; photo blobs are never duplicated. */
  photoIds?: string[];
  coverPhotoId?: string;
  coverThumbnailBlob?: Blob;
}

export type DecorationKind = "star" | "snowflake" | "holly" | "ornament";

/** A decoration placed on one of the template/layout's predefined anchor points. */
export interface DecorationPlacement {
  id: string;
  kind: DecorationKind;
  anchor: number;
}

export type ScrapbookLayoutId = "polaroid-pile" | "grid-four" | "hero-trio" | "film-row";
export type ScrapbookBackgroundId = "cream" | "kraft" | "forest" | "burgundy";

export interface ScrapbookSlotRecord {
  photoId: string | null;
  caption: string;
}

export interface ScrapbookRecord {
  id: string;
  title: string;
  layoutId: ScrapbookLayoutId;
  backgroundId: ScrapbookBackgroundId;
  slots: ScrapbookSlotRecord[];
  decorations: DecorationPlacement[];
  createdAt: number;
  updatedAt: number;
  renderedPreviewBlob?: Blob;
}

export type PostcardOrientation = "portrait" | "landscape";
export type PostcardFontId = "display" | "sans" | "script";
export type PostcardTextAlign = "left" | "center" | "right";

export interface PostcardPhotoTransform {
  /** 1 = "cover" fit; larger values zoom in. */
  zoom: number;
  /** Pan, -1..1 across the available overflow. */
  offsetX: number;
  offsetY: number;
}

export interface PostcardRecord {
  id: string;
  title: string;
  templateId: FrameThemeId;
  orientation: PostcardOrientation;
  photoId: string | null;
  photoTransform: PostcardPhotoTransform;
  to: string;
  message: string;
  from: string;
  textAlign: PostcardTextAlign;
  fontId: PostcardFontId;
  /** `null` = the template's default text color. */
  textColorId: string | null;
  decorations: DecorationPlacement[];
  createdAt: number;
  updatedAt: number;
  renderedPreviewBlob?: Blob;
  /** Set once the postcard has been saved to Christmas Memories. */
  savedMemoryId?: string;
  /** Headline greeting, separate from the personal message. */
  greeting?: string;
  /** True when the user switched the template's built-in ornaments off. */
  ornamentsHidden?: boolean;
  /** Background variant of the template; absent = the template's first. */
  backgroundId?: string;
}

export type FrameOrientation = "portrait" | "landscape" | "square";

/** A framed photo. Only the settings and a photo reference are stored; the photo is never modified. */
export interface FrameRecord {
  id: string;
  title: string;
  frameId: FrameThemeId;
  orientation: FrameOrientation;
  photoId: string | null;
  photoTransform: PostcardPhotoTransform;
  caption: string;
  createdAt: number;
  updatedAt: number;
  renderedPreviewBlob?: Blob;
}

export interface DraftRecord {
  id: "active-studio" | "active-postcard" | "active-photobooth";
  project: CreativeProject;
  updatedAt: number;
}

export interface StorageStatus {
  mode: "indexeddb" | "memory-fallback";
  available: boolean;
  usageBytes: number | null;
  quotaBytes: number | null;
  usageRatio: number | null;
  isNearQuota: boolean;
  errorReason?: "unavailable" | "init_failed" | "quota_exceeded";
}
