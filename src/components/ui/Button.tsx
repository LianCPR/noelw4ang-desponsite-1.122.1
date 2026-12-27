import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { Loader2 } from "lucide-react";

export type ButtonVariant = "primary" | "secondary" | "tertiary" | "destructive";
export type ButtonSize = "md" | "lg";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-burgundy-600 text-cream-50 hover:bg-burgundy-700 active:bg-burgundy-800 border border-transparent",
  secondary:
    "bg-forest-700 text-cream-50 hover:bg-forest-800 active:bg-forest-800 border border-transparent",
  tertiary:
    "bg-cream-50 text-brown-900 border border-brown-300 hover:bg-cream-200 hover:border-burgundy-600",
  destructive: "bg-semantic-error text-cream-50 hover:opacity-90 border border-transparent",
};

const sizeClasses: Record<ButtonSize, string> = {
  md: "min-h-[44px] px-5 py-2.5 text-[15px]",
  lg: "min-h-[48px] px-6 py-3 text-base",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "primary",
      size = "md",
      isLoading = false,
      leftIcon,
      rightIcon,
      disabled,
      className = "",
      children,
      type = "button",
      ...rest
    },
    ref,
  ) => {
    const isDisabled = disabled || isLoading;

    return (
      <button
        ref={ref}
        type={type}
        disabled={isDisabled}
        aria-busy={isLoading || undefined}
        className={`inline-flex items-center justify-center gap-2 rounded-md font-semibold leading-[1.35] transition-all duration-150 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-45 ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
        {...rest}
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          leftIcon && <span aria-hidden="true">{leftIcon}</span>
        )}
        <span>{children}</span>
        {!isLoading && rightIcon && <span aria-hidden="true">{rightIcon}</span>}
      </button>
    );
  },
);

Button.displayName = "Button";
