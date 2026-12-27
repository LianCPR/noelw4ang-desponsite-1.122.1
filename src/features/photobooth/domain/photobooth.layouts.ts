import type { PhotoboothLayoutId } from "./photobooth.types";

export interface PhotoboothLayoutSpec {
  id: PhotoboothLayoutId;
  photoCount: number;
  columns: number;
  rows: number;
  slotAspectRatio: number; // width / height
  canvasWidth: number;
  canvasHeight: number;
  padding: number;
  gap: number;
  footerHeight: number;
  backgroundColor: string;
  borderColor: string;
  accentColor: string;
  textColor: string;
}

/**
 * P0 photobooth layouts. Every slot is 4:3 and every canvas is sized so the
 * slot grid, padding, gaps, and footer fit exactly without cropping.
 */
export const PHOTOBOOTH_LAYOUTS: Record<PhotoboothLayoutId, PhotoboothLayoutSpec> = {
  "1": {
    id: "1",
    photoCount: 1,
    columns: 1,
    rows: 1,
    slotAspectRatio: 4 / 3,
    canvasWidth: 1200,
    canvasHeight: 1052,
    padding: 64,
    gap: 0,
    footerHeight: 120,
    backgroundColor: "#FFFDF9",
    borderColor: "#D8CBB8",
    accentColor: "#7A1F2B",
    textColor: "#2E1F16",
  },
  "2": {
    id: "2",
    photoCount: 2,
    columns: 1,
    rows: 2,
    slotAspectRatio: 4 / 3,
    canvasWidth: 800,
    canvasHeight: 1300,
    padding: 48,
    gap: 28,
    footerHeight: 120,
    backgroundColor: "#FFFDF9",
    borderColor: "#D8CBB8",
    accentColor: "#7A1F2B",
    textColor: "#2E1F16",
  },
  "3": {
    id: "3",
    photoCount: 3,
    columns: 1,
    rows: 3,
    slotAspectRatio: 4 / 3,
    canvasWidth: 760,
    canvasHeight: 1768,
    padding: 44,
    gap: 24,
    footerHeight: 120,
    backgroundColor: "#FFFDF9",
    borderColor: "#D8CBB8",
    accentColor: "#1F4232",
    textColor: "#2E1F16",
  },
  "4": {
    id: "4",
    photoCount: 4,
    columns: 1,
    rows: 4,
    slotAspectRatio: 4 / 3,
    canvasWidth: 720,
    canvasHeight: 2186,
    padding: 40,
    gap: 22,
    footerHeight: 120,
    backgroundColor: "#FFFDF9",
    borderColor: "#D8CBB8",
    accentColor: "#7A1F2B",
    textColor: "#2E1F16",
  },
  "6": {
    id: "6",
    photoCount: 6,
    columns: 2,
    rows: 3,
    slotAspectRatio: 4 / 3,
    canvasWidth: 1200,
    canvasHeight: 1479,
    padding: 48,
    gap: 24,
    footerHeight: 120,
    backgroundColor: "#FFFDF9",
    borderColor: "#C9A461",
    accentColor: "#1F4232",
    textColor: "#2E1F16",
  },
};

export const PHOTOBOOTH_LAYOUT_LIST: readonly PhotoboothLayoutSpec[] = [
  PHOTOBOOTH_LAYOUTS["1"],
  PHOTOBOOTH_LAYOUTS["2"],
  PHOTOBOOTH_LAYOUTS["3"],
  PHOTOBOOTH_LAYOUTS["4"],
  PHOTOBOOTH_LAYOUTS["6"],
];
