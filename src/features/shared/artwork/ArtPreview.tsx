import { useEffect, useRef } from "react";
import type { Ctx2D } from "@/features/shared/canvas/canvasKit";

export interface ArtPreviewProps {
  width: number;
  height: number;
  draw: (ctx: Ctx2D, width: number, height: number) => void;
  label: string;
  className?: string;
}

/** A small static canvas preview of a template or frame, drawn by the real renderer. */
export function ArtPreview({ width, height, draw, label, className = "" }: ArtPreviewProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const scale = 420 / Math.max(width, height);
  const w = Math.round(width * scale);
  const h = Math.round(height * scale);

  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);
    draw(ctx, w, h);
    // Redraw once web fonts finish loading.
    let cancelled = false;
    void document.fonts?.ready.then(() => !cancelled && draw(ctx, w, h));
    return () => {
      cancelled = true;
    };
  }, [draw, w, h]);

  return (
    <canvas
      ref={ref}
      width={w}
      height={h}
      role="img"
      aria-label={label}
      className={`block h-auto max-w-full ${className}`}
    />
  );
}
