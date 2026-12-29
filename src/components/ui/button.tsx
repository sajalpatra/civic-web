import * as React from "react";
import { cn } from "@/lib/utils";

const variants = {
  default: "bg-primary text-on-primary hover:bg-primary-hover",
  destructive: "bg-danger text-white hover:opacity-90",
  outline: "border border-line-strong bg-surface text-ink hover:bg-subtle",
  secondary: "bg-subtle text-ink hover:bg-line",
  ghost: "text-muted hover:bg-subtle hover:text-ink",
  link: "text-primary underline-offset-4 hover:underline",
};

const sizes = {
  default: "h-10 px-4",
  sm: "h-8 px-3",
  lg: "h-11 px-6",
  icon: "h-10 w-10",
};

export const buttonClasses = (
  variant: keyof typeof variants = "default",
  size: keyof typeof sizes = "default",
  className?: string
) =>
  cn(
    "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-50",
    variants[variant],
    sizes[size],
    className
  );

const Button = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: keyof typeof variants;
    size?: keyof typeof sizes;
  }
>(({ className, variant, size, ...props }, ref) => (
  <button
    className={buttonClasses(variant, size, className)}
    ref={ref}
    {...props}
  />
));
Button.displayName = "Button";

export { Button };
