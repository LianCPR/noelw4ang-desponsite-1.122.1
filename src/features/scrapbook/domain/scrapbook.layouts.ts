import type {
  DecorationKind,
  ScrapbookBackgroundId,
  ScrapbookLayoutId,
} from "@/domain/models/creative";

/** The page is a square design canvas; the renderer scales it to the output size. */
export const SCRAPBOOK_PAGE_SIZE = 1500;

/**
 * Every scrapbook always stores this many slots. A layout only uses the first N, so
 * switching layouts never discards a photo or a caption.
 */
export const MAX_SCRAPBOOK_SLOTS = 4;
export const SCRAPBOOK_CAPTION_MAX = 80;

export type ScrapbookSlotStyle = "polaroid" | "film";

export interface ScrapbookSlotSpec {
  x: number;
  y: number;
  w: number;
  h: number;
  /** Radians, applied around the slot centre. */
  rotation: number;
  style: ScrapbookSlotStyle;
  /** Show a strip of washi tape across the top edge. */
  tape?: boolean;
}

export interface DecorationAnchor {
  x: number;
  y: number;
  size: number;
}

export interface ScrapbookLayoutSpec {
  id: ScrapbookLayoutId;
  slotCount: number;
  slots: readonly ScrapbookSlotSpec[];
  /** Places where a decoration can sit, in the order they are filled. */
  anchors: readonly DecorationAnchor[];
}

export const SCRAPBOOK_LAYOUTS: Record<ScrapbookLayoutId, ScrapbookLayoutSpec> = {
  "polaroid-pile": {
    id: "polaroid-pile",
    slotCount: 3,
    slots: [
      { x: 110, y: 110, w: 560, h: 680, rotation: -0.06, style: "polaroid", tape: true },
      { x: 830, y: 90, w: 560, h: 680, rotation: 0.05, style: "polaroid", tape: true },
      { x: 470, y: 780, w: 560, h: 680, rotation: -0.03, style: "polaroid", tape: true },
    ],
    anchors: [
      { x: 750, y: 330, size: 110 },
      { x: 1390, y: 1330, size: 120 },
      { x: 150, y: 1320, size: 120 },
      { x: 1300, y: 960, size: 100 },
    ],
  },
  "grid-four": {
    id: "grid-four",
    slotCount: 4,
    slots: [
      { x: 100, y: 70, w: 600, h: 690, rotation: -0.02, style: "polaroid" },
      { x: 800, y: 70, w: 600, h: 690, rotation: 0.02, style: "polaroid" },
      { x: 100, y: 780, w: 600, h: 690, rotation: 0.02, style: "polaroid" },
      { x: 800, y: 780, w: 600, h: 690, rotation: -0.02, style: "polaroid" },
    ],
    anchors: [
      { x: 750, y: 760, size: 120 },
      { x: 90, y: 60, size: 90 },
      { x: 1410, y: 1440, size: 90 },
      { x: 1420, y: 60, size: 80 },
    ],
  },
  "hero-trio": {
    id: "hero-trio",
    slotCount: 4,
    slots: [
      { x: 110, y: 270, w: 800, h: 940, rotation: -0.025, style: "polaroid", tape: true },
      { x: 1010, y: 70, w: 380, h: 440, rotation: 0.04, style: "polaroid" },
      { x: 1010, y: 540, w: 380, h: 440, rotation: -0.03, style: "polaroid" },
      { x: 1010, y: 1010, w: 380, h: 440, rotation: 0.03, style: "polaroid" },
    ],
    anchors: [
      { x: 100, y: 140, size: 130 },
      { x: 930, y: 1300, size: 120 },
      { x: 120, y: 1340, size: 110 },
      { x: 930, y: 130, size: 90 },
    ],
  },
  "film-row": {
    id: "film-row",
    slotCount: 3,
    slots: [
      { x: 95, y: 520, w: 400, h: 400, rotation: 0, style: "film" },
      { x: 550, y: 520, w: 400, h: 400, rotation: 0, style: "film" },
      { x: 1005, y: 520, w: 400, h: 400, rotation: 0, style: "film" },
    ],
    anchors: [
      { x: 140, y: 210, size: 130 },
      { x: 1360, y: 250, size: 120 },
      { x: 220, y: 1300, size: 110 },
      { x: 1300, y: 1290, size: 120 },
    ],
  },
};

export const SCRAPBOOK_LAYOUT_ORDER: readonly ScrapbookLayoutId[] = [
  "polaroid-pile",
  "grid-four",
  "hero-trio",
  "film-row",
];

export interface ScrapbookBackgroundSpec {
  id: ScrapbookBackgroundId;
  base: string;
  /** Texture and caption colors chosen for contrast on this paper. */
  ink: string;
  texture: "speckle" | "fibers" | "stitch";
  stitch?: string;
}

/** Hex values mirror the Phase 01 palette (cream-100, kraft/brown, forest-700, burgundy-600). */
export const SCRAPBOOK_BACKGROUNDS: Record<ScrapbookBackgroundId, ScrapbookBackgroundSpec> = {
  cream: { id: "cream", base: "#F8F1E4", ink: "#4A3426", texture: "speckle" },
  kraft: { id: "kraft", base: "#C9A97A", ink: "#2E1F16", texture: "fibers" },
  forest: { id: "forest", base: "#1F4232", ink: "#F8F1E4", texture: "stitch", stitch: "#C9A461" },
  burgundy: {
    id: "burgundy",
    base: "#7A1F2B",
    ink: "#F8F1E4",
    texture: "stitch",
    stitch: "#F0DDB0",
  },
};

export const SCRAPBOOK_BACKGROUND_ORDER: readonly ScrapbookBackgroundId[] = [
  "cream",
  "kraft",
  "forest",
  "burgundy",
];

export const SCRAPBOOK_DECORATION_KINDS: readonly DecorationKind[] = [
  "star",
  "snowflake",
  "holly",
  "ornament",
];

/** Decoration colors that read well on every background. */
export const SCRAPBOOK_DECORATION_PALETTE: Record<
  DecorationKind,
  { primary: string; secondary: string }
> = {
  star: { primary: "#C9A461", secondary: "#C9A461" },
  snowflake: { primary: "#FFFDF9", secondary: "#FFFDF9" },
  holly: { primary: "#2F7A4F", secondary: "#B3262F" },
  ornament: { primary: "#B3262F", secondary: "#C9A461" },
};
