import { forwardRef, type ButtonHTMLAttributes } from "react";

export interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  variant?: "ghost" | "surface" | "primary";
}

const variantClasses = {
  ghost: "bg-transparent text-brown-900 hover:bg-cream-200",
  surface: "bg-cream-50 text-brown-900 border border-brown-300 hover:bg-cream-200",
  primary: "bg-burgundy-600 text-cream-50 hover:bg-burgundy-700",
};

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ label, variant = "surface", className = "", children, type = "button", ...rest }, ref) => (
    <button
      ref={ref}
      type={type}
      aria-label={label}
      title={label}
      className={`inline-flex h-11 w-11 items-center justify-center rounded-md transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-45 ${variantClasses[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  ),
);

IconButton.displayName = "IconButton";
