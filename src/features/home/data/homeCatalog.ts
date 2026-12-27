import type { FrameThemeId } from "@/domain/models/creative";

export interface FeaturedFrameConcept {
  id: FrameThemeId;
  frameBgClass: string;
  frameBorderClass: string;
  slotBgClass: string;
  accentTextClass: string;
}

export const FEATURED_FRAME_CONCEPTS: readonly FeaturedFrameConcept[] = [
  {
    id: "classic",
    frameBgClass: "bg-cream-50",
    frameBorderClass: "border-burgundy-600/40",
    slotBgClass: "bg-burgundy-600/15",
    accentTextClass: "text-burgundy-600",
  },
  {
    id: "vintage",
    frameBgClass: "bg-[#221A15]",
    frameBorderClass: "border-gold-400/40",
    slotBgClass: "bg-cream-200/20",
    accentTextClass: "text-gold-400",
  },
  {
    id: "snowy",
    frameBgClass: "bg-[#F5F8FA]",
    frameBorderClass: "border-[#C5D5E0]",
    slotBgClass: "bg-[#DCE7EE]",
    accentTextClass: "text-semantic-info",
  },
  {
    id: "cozy",
    frameBgClass: "bg-[#EFE4D4]",
    frameBorderClass: "border-brown-600/35",
    slotBgClass: "bg-brown-600/15",
    accentTextClass: "text-brown-900",
  },
  {
    id: "pink",
    frameBgClass: "bg-[#FDF1F3]",
    frameBorderClass: "border-[#E3B5BE]",
    slotBgClass: "bg-[#F2D5DC]",
    accentTextClass: "text-burgundy-600",
  },
  {
    id: "midnight",
    frameBgClass: "bg-midnight",
    frameBorderClass: "border-gold-400/50",
    slotBgClass: "bg-gold-400/20",
    accentTextClass: "text-gold-400",
  },
];
