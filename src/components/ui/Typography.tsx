import type { HTMLAttributes } from "react";

type Variant = "display" | "h1" | "h2" | "h3" | "bodyLg" | "body" | "caption" | "micro";

const variantStyles: Record<Variant, string> = {
  display:
    "font-display text-[2.25rem] md:text-[3.5rem] font-semibold leading-[1.12] tracking-[-0.02em]",
  h1: "font-display text-[1.875rem] md:text-[2.5rem] font-semibold leading-[1.18] tracking-[-0.015em]",
  h2: "font-display text-[1.5rem] md:text-[1.875rem] font-semibold leading-[1.25] tracking-[-0.01em]",
  h3: "font-display text-[1.25rem] md:text-[1.375rem] font-semibold leading-[1.3]",
  bodyLg: "font-sans text-[1.0625rem] md:text-[1.125rem] leading-[1.6] text-brown-600",
  body: "font-sans text-base leading-[1.6] text-brown-900",
  caption: "font-sans text-[0.8125rem] leading-[1.45] text-brown-600",
  micro: "font-sans text-xs font-semibold uppercase tracking-[0.06em] leading-[1.3]",
};

export interface TypographyProps extends HTMLAttributes<HTMLElement> {
  variant?: Variant;
  as?: "h1" | "h2" | "h3" | "p" | "span" | "div";
}

export function Typography({
  variant = "body",
  as: Tag = "p",
  className = "",
  children,
  ...rest
}: TypographyProps) {
  return (
    <Tag className={`${variantStyles[variant]} ${className}`} {...rest}>
      {children}
    </Tag>
  );
}
