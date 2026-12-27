import type { HTMLAttributes } from "react";

export type SurfaceTone = "canvas" | "paper" | "subtle" | "stage" | "midnight";

export interface SurfaceProps extends HTMLAttributes<HTMLDivElement> {
  tone?: SurfaceTone;
}

const toneClasses: Record<SurfaceTone, string> = {
  canvas: "bg-cream-100 text-brown-900",
  paper: "bg-cream-50 text-brown-900 border border-[#E6DBC9]",
  subtle: "bg-cream-200 text-brown-900",
  stage: "bg-stage text-cream-100",
  midnight: "bg-midnight text-cream-100",
};

export function Surface({ tone = "paper", className = "", children, ...rest }: SurfaceProps) {
  return (
    <div className={`${toneClasses[tone]} ${className}`} {...rest}>
      {children}
    </div>
  );
}
