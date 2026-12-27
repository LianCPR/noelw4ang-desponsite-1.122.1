import type { HTMLAttributes } from "react";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
}

export function Card({ interactive = false, className = "", children, ...rest }: CardProps) {
  return (
    <div
      className={`noel-paper-surface rounded-lg p-5 md:p-6 ${
        interactive ? "transition-all duration-200 hover:-translate-y-0.5 hover:shadow-noel-md" : ""
      } ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
