import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Loader2 } from "lucide-react";
import clsx from "clsx";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost";
  isLoading?: boolean;
  children: ReactNode;
}

export function Button({
  variant = "primary",
  isLoading = false,
  disabled,
  className,
  children,
  ...rest
}: ButtonProps) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-60";

  const variants = {
    primary:
      "bg-accent text-white hover:bg-accent-hover dark:bg-accent-dark dark:hover:bg-accent-hover-dark",
    secondary:
      "bg-canvas text-ink hover:bg-hairline dark:bg-surface-raised-dark dark:text-ink-dark dark:hover:bg-hairline-dark",
    ghost:
      "border border-hairline bg-transparent text-ink hover:bg-canvas dark:border-hairline-dark dark:text-ink-dark dark:hover:bg-surface-raised-dark",
  };

  return (
    <button
      className={clsx(base, variants[variant], className)}
      disabled={disabled || isLoading}
      {...rest}
    >
      {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}
