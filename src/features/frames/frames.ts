import type { FrameOrientation, FrameThemeId } from "@/domain/models/creative";
import type { ArtOp, PhotoStyle } from "@/features/shared/artwork/draw";

export type FrameCategory = "timeless" | "winter" | "festive";
export const FRAME_CATEGORIES: readonly FrameCategory[] = ["timeless", "winter", "festive"];

export interface FrameDesign {
  id: FrameThemeId;
  category: FrameCategory;
  /** Frame thickness around the photo, as fractions of the short side. */
  margin: { top: number; side: number; bottom: number };
  background: readonly ArtOp[];
  overlay: readonly ArtOp[];
  photo: PhotoStyle;
  captionColor: string;
  captionFont: "display" | "sans" | "script";
}

export const FRAME_SIZE: Record<FrameOrientation, { width: number; height: number }> = {
  portrait: { width: 1200, height: 1500 },
  landscape: { width: 1500, height: 1200 },
  square: { width: 1400, height: 1400 },
};
export const FRAME_ORIENTATIONS: readonly FrameOrientation[] = ["portrait", "square", "landscape"];
export const FRAME_LIMITS = { title: 80, caption: 60 } as const;

const corner = (
  x: number,
  y: number,
  kind: "holly" | "ornament" | "snowflake" | "star",
  primary: string,
  secondary: string,
  size = 0.1,
): ArtOp => ({
  type: "decor",
  kind,
  x,
  y,
  size,
  primary,
  secondary,
});

export const FRAME_DESIGNS: readonly FrameDesign[] = [
  {
    id: "classic",
    category: "timeless",
    margin: { top: 0.09, side: 0.09, bottom: 0.17 },
    background: [
      { type: "fill", color: "#7A1F2B" },
      { type: "border", inset: 0.025, width: 0.006, color: "#C9A461" },
      { type: "border", inset: 0.045, width: 0.002, color: "#C9A461" },
    ],
    overlay: [
      corner(0.09, 0.075, "holly", "#2F7A4F", "#C9A461", 0.13),
      corner(0.91, 0.075, "holly", "#2F7A4F", "#C9A461", 0.13),
    ],
    photo: { mat: 0.014 },
    captionColor: "#F8F1E4",
    captionFont: "display",
  },
  {
    id: "vintage",
    category: "timeless",
    margin: { top: 0.11, side: 0.055, bottom: 0.2 },
    background: [
      { type: "fill", color: "#EFE3CB" },
      { type: "dots", count: 500, color: "rgb(46 31 22 / 0.1)", min: 0.001, max: 0.003, seed: 31 },
    ],
    overlay: [{ type: "film", band: 0.055, color: "#18120E", hole: "#EFE3CB" }],
    photo: { mat: 0.01, matColor: "#18120E", tint: "rgb(150 100 40 / 0.14)" },
    captionColor: "#2E1F16",
    captionFont: "sans",
  },
  {
    id: "snowy",
    category: "winter",
    margin: { top: 0.1, side: 0.09, bottom: 0.17 },
    background: [
      { type: "gradient", from: "#C9DCE6", to: "#F7FBFC" },
      { type: "dots", count: 260, color: "#FFFFFF", min: 0.002, max: 0.009, seed: 41 },
    ],
    overlay: [
      corner(0.085, 0.07, "snowflake", "#5F8CA3", "#5F8CA3", 0.11),
      corner(0.915, 0.93, "snowflake", "#5F8CA3", "#5F8CA3", 0.11),
    ],
    photo: { mat: 0.014, radius: 0.06, shadow: true },
    captionColor: "#1F4232",
    captionFont: "script",
  },
  {
    id: "cozy",
    category: "winter",
    margin: { top: 0.1, side: 0.1, bottom: 0.18 },
    background: [
      { type: "fill", color: "#1F4232" },
      { type: "plaid", color: "rgb(122 31 43 / 0.34)", step: 0.11 },
      { type: "border", inset: 0.04, width: 0.004, color: "#C9A461", dash: 0.022 },
    ],
    overlay: [corner(0.91, 0.07, "ornament", "#B3262F", "#C9A461", 0.11)],
    photo: { mat: 0.018, shadow: true },
    captionColor: "#F8F1E4",
    captionFont: "script",
  },
  {
    id: "pink",
    category: "festive",
    margin: { top: 0.1, side: 0.095, bottom: 0.18 },
    background: [
      { type: "fill", color: "#F7DDE0" },
      { type: "candy", width: 0.04, colors: ["#FFFDF9", "#C94F62"] },
    ],
    overlay: [
      corner(0.11, 0.09, "ornament", "#C94F62", "#C9A461"),
      corner(0.89, 0.09, "star", "#C9A461", "#C9A461", 0.08),
    ],
    photo: { mat: 0.02, shadow: true },
    captionColor: "#7A1F2B",
    captionFont: "script",
  },
  {
    id: "midnight",
    category: "festive",
    margin: { top: 0.11, side: 0.085, bottom: 0.18 },
    background: [
      { type: "gradient", from: "#0E1A22", to: "#1B2E2A" },
      { type: "stars", count: 60, color: "#C9A461", size: 0.012, seed: 51 },
    ],
    overlay: [
      { type: "moon", x: 0.9, y: 0.055, r: 0.033, color: "#F0DDB0" },
      { type: "corners", inset: 0.028, length: 0.07, width: 0.005, color: "#C9A461" },
    ],
    photo: { mat: 0.006, matColor: "#C9A461" },
    captionColor: "#F8F1E4",
    captionFont: "display",
  },
];

export function getFrameDesign(id: FrameThemeId): FrameDesign {
  return FRAME_DESIGNS.find((design) => design.id === id) ?? FRAME_DESIGNS[0]!;
}
