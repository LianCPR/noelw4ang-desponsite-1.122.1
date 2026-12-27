import type { FrameThemeId, PostcardFontId, PostcardOrientation } from "@/domain/models/creative";
import type { Rect } from "@/features/shared/canvas/canvasKit";
import type { ArtOp, PhotoStyle } from "@/features/shared/artwork/draw";

export type PostcardRegion = "greeting" | "to" | "message" | "from";

export interface PostcardBackground {
  id: string;
  /** Drawn under everything. */
  ops: readonly ArtOp[];
  /** Default text color that stays readable on this background. */
  ink: string;
}

export interface PostcardTemplate {
  id: FrameThemeId;
  backgrounds: readonly [PostcardBackground, PostcardBackground];
  /** Drawn above the photo. */
  overlay: readonly ArtOp[];
  photo: PhotoStyle;
  greetingFont: PostcardFontId;
  bodyFont: PostcardFontId;
  /** Built-in ornaments the user can switch off. */
  ornaments: readonly ArtOp[];
  layout: Record<PostcardOrientation, Record<PostcardRegion | "photo", Rect>>;
}

export const POSTCARD_SIZE: Record<PostcardOrientation, { width: number; height: number }> = {
  portrait: { width: 1200, height: 1800 },
  landscape: { width: 1800, height: 1200 },
};

/** Sticker positions in the card margins, clear of the photo and text regions. */
export const STICKER_ANCHORS: Record<PostcardOrientation, readonly { x: number; y: number }[]> = {
  portrait: [
    { x: 0.062, y: 0.66 },
    { x: 0.938, y: 0.66 },
    { x: 0.062, y: 0.86 },
  ],
  landscape: [
    { x: 0.037, y: 0.36 },
    { x: 0.963, y: 0.36 },
    { x: 0.963, y: 0.66 },
  ],
};
export const STICKER_SIZE = 0.062;
export const PRESET_WISHES = ["warm", "joy", "family", "newyear"] as const;

export const POSTCARD_LIMITS = { title: 80, greeting: 60, to: 40, message: 280, from: 40 } as const;

/** Text colors from the approved palette (hex mirrors of the design tokens). */
export const TEXT_COLORS = {
  brown: "#4A3426",
  burgundy: "#7A1F2B",
  forest: "#1F4232",
  cream: "#F8F1E4",
  gold: "#C9A461",
} as const;
export type TextColorId = keyof typeof TEXT_COLORS;

const r = (x: number, y: number, w: number, h: number): Rect => ({ x, y, w, h });

const STACKED: PostcardTemplate["layout"] = {
  portrait: {
    greeting: r(0.1, 0.06, 0.8, 0.09),
    photo: r(0.11, 0.18, 0.78, 0.46),
    to: r(0.12, 0.69, 0.76, 0.045),
    message: r(0.12, 0.74, 0.76, 0.13),
    from: r(0.12, 0.88, 0.76, 0.045),
  },
  landscape: {
    photo: r(0.07, 0.11, 0.48, 0.78),
    greeting: r(0.6, 0.11, 0.33, 0.2),
    to: r(0.6, 0.35, 0.33, 0.07),
    message: r(0.6, 0.44, 0.33, 0.33),
    from: r(0.6, 0.81, 0.33, 0.07),
  },
};

/** Photo first, headline underneath it. */
const PHOTO_FIRST: PostcardTemplate["layout"] = {
  portrait: {
    photo: r(0.09, 0.09, 0.82, 0.52),
    greeting: r(0.1, 0.64, 0.8, 0.075),
    to: r(0.12, 0.725, 0.76, 0.042),
    message: r(0.12, 0.772, 0.76, 0.108),
    from: r(0.12, 0.888, 0.76, 0.042),
  },
  landscape: {
    photo: r(0.45, 0.11, 0.48, 0.78),
    greeting: r(0.07, 0.11, 0.33, 0.2),
    to: r(0.07, 0.35, 0.33, 0.07),
    message: r(0.07, 0.44, 0.33, 0.33),
    from: r(0.07, 0.81, 0.33, 0.07),
  },
};

const holly = (x: number, y: number): ArtOp => ({
  type: "decor",
  kind: "holly",
  x,
  y,
  size: 0.11,
  primary: "#2F7A4F",
  secondary: "#B3262F",
});
const flake = (x: number, y: number, size: number, color: string): ArtOp => ({
  type: "decor",
  kind: "snowflake",
  x,
  y,
  size,
  primary: color,
  secondary: color,
});
const star = (x: number, y: number, size: number): ArtOp => ({
  type: "decor",
  kind: "star",
  x,
  y,
  size,
  primary: "#C9A461",
  secondary: "#C9A461",
});
const bauble = (x: number, y: number, primary: string): ArtOp => ({
  type: "decor",
  kind: "ornament",
  x,
  y,
  size: 0.1,
  primary,
  secondary: "#C9A461",
});

export const POSTCARD_TEMPLATES: readonly PostcardTemplate[] = [
  {
    id: "classic",
    backgrounds: [
      {
        id: "cream",
        ink: TEXT_COLORS.burgundy,
        ops: [
          { type: "fill", color: "#F8F1E4" },
          { type: "border", inset: 0.025, width: 0.014, color: "#7A1F2B" },
          { type: "border", inset: 0.045, width: 0.003, color: "#C9A461" },
        ],
      },
      {
        id: "burgundy",
        ink: TEXT_COLORS.cream,
        ops: [
          { type: "fill", color: "#7A1F2B" },
          { type: "border", inset: 0.03, width: 0.004, color: "#C9A461" },
          { type: "border", inset: 0.045, width: 0.002, color: "#C9A461" },
        ],
      },
    ],
    overlay: [],
    photo: { mat: 0.016, shadow: true },
    greetingFont: "display",
    bodyFont: "display",
    ornaments: [holly(0.065, 0.038), holly(0.935, 0.962)],
    layout: STACKED,
  },
  {
    id: "vintage",
    backgrounds: [
      {
        id: "kraft",
        ink: "#2E1F16",
        ops: [
          { type: "fill", color: "#D8BF94" },
          {
            type: "dots",
            count: 700,
            color: "rgb(46 31 22 / 0.12)",
            min: 0.001,
            max: 0.003,
            seed: 11,
          },
        ],
      },
      {
        id: "sepia",
        ink: TEXT_COLORS.cream,
        ops: [
          { type: "fill", color: "#3A281C" },
          {
            type: "dots",
            count: 500,
            color: "rgb(248 241 228 / 0.08)",
            min: 0.001,
            max: 0.003,
            seed: 12,
          },
        ],
      },
    ],
    overlay: [{ type: "film", band: 0.042, color: "#18120E", hole: "#F8F1E4" }],
    photo: { mat: 0.012, matColor: "#18120E", tint: "rgb(150 100 40 / 0.16)" },
    greetingFont: "sans",
    bodyFont: "sans",
    ornaments: [{ type: "corners", inset: 0.065, length: 0.05, width: 0.004, color: "#7A1F2B" }],
    layout: PHOTO_FIRST,
  },
  {
    id: "snowy",
    backgrounds: [
      {
        id: "frost",
        ink: TEXT_COLORS.forest,
        ops: [
          { type: "gradient", from: "#DCE8EE", to: "#FBFDFD" },
          { type: "dots", count: 220, color: "#FFFFFF", min: 0.002, max: 0.008, seed: 3 },
        ],
      },
      {
        id: "dusk",
        ink: TEXT_COLORS.cream,
        ops: [
          { type: "gradient", from: "#33505F", to: "#6E8C99" },
          {
            type: "dots",
            count: 220,
            color: "rgb(255 255 255 / 0.85)",
            min: 0.002,
            max: 0.007,
            seed: 4,
          },
        ],
      },
    ],
    overlay: [],
    photo: { mat: 0.014, radius: 0.07, shadow: true },
    greetingFont: "script",
    bodyFont: "sans",
    ornaments: [
      flake(0.065, 0.04, 0.075, "#7FA9BF"),
      flake(0.945, 0.035, 0.055, "#7FA9BF"),
      flake(0.93, 0.955, 0.075, "#7FA9BF"),
    ],
    layout: STACKED,
  },
  {
    id: "cozy",
    backgrounds: [
      {
        id: "plaid",
        ink: TEXT_COLORS.cream,
        ops: [
          { type: "fill", color: "#1F4232" },
          { type: "plaid", color: "rgb(122 31 43 / 0.28)", step: 0.12 },
          { type: "border", inset: 0.035, width: 0.004, color: "#C9A461", dash: 0.02 },
        ],
      },
      {
        id: "cocoa",
        ink: TEXT_COLORS.cream,
        ops: [
          { type: "fill", color: "#5A3D2B" },
          { type: "plaid", color: "rgb(248 241 228 / 0.07)", step: 0.09 },
          { type: "border", inset: 0.035, width: 0.004, color: "#C9A461", dash: 0.02 },
        ],
      },
    ],
    overlay: [],
    photo: { mat: 0.022, rotation: -0.025, shadow: true },
    greetingFont: "script",
    bodyFont: "display",
    ornaments: [bauble(0.9, 0.07, "#B3262F"), holly(0.1, 0.93)],
    layout: PHOTO_FIRST,
  },
  {
    id: "pink",
    backgrounds: [
      {
        id: "blush",
        ink: TEXT_COLORS.burgundy,
        ops: [
          { type: "fill", color: "#F7DDE0" },
          { type: "candy", width: 0.035, colors: ["#FFFDF9", "#C94F62"] },
        ],
      },
      {
        id: "rose",
        ink: TEXT_COLORS.burgundy,
        ops: [
          { type: "fill", color: "#EFC3CB" },
          {
            type: "dots",
            count: 90,
            color: "rgb(255 253 249 / 0.7)",
            min: 0.006,
            max: 0.012,
            seed: 8,
          },
        ],
      },
    ],
    overlay: [],
    photo: { mat: 0.022, matBottom: 0.02, rotation: 0.03, shadow: true },
    greetingFont: "script",
    bodyFont: "sans",
    ornaments: [bauble(0.1, 0.08, "#C94F62"), star(0.9, 0.09, 0.08), star(0.88, 0.91, 0.06)],
    layout: STACKED,
  },
  {
    id: "midnight",
    backgrounds: [
      {
        id: "night",
        ink: TEXT_COLORS.cream,
        ops: [
          { type: "gradient", from: "#0E1A22", to: "#1B2E2A" },
          { type: "stars", count: 40, color: "rgb(201 164 97 / 0.55)", size: 0.009, seed: 21 },
        ],
      },
      {
        id: "espresso",
        ink: TEXT_COLORS.cream,
        ops: [
          { type: "fill", color: "#18120E" },
          { type: "stars", count: 34, color: "rgb(201 164 97 / 0.55)", size: 0.009, seed: 22 },
        ],
      },
    ],
    overlay: [],
    photo: { mat: 0.006, matColor: "#C9A461", shadow: true },
    greetingFont: "display",
    bodyFont: "display",
    ornaments: [
      { type: "moon", x: 0.935, y: 0.038, r: 0.028, color: "#F0DDB0" },
      star(0.06, 0.038, 0.048),
    ],
    layout: PHOTO_FIRST,
  },
];

export function getTemplate(id: FrameThemeId): PostcardTemplate {
  return POSTCARD_TEMPLATES.find((template) => template.id === id) ?? POSTCARD_TEMPLATES[0]!;
}
