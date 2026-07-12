import { forwardRef } from "react";
import type { InputHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, id, className, ...rest }, ref) => {
    const inputId = id ?? label.toLowerCase().replace(/\s+/g, "-");

    return (
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor={inputId}
          className="text-sm font-medium text-ink-secondary dark:text-ink-secondary-dark"
        >
          {label}
        </label>
        <input
          id={inputId}
          ref={ref}
          className={`rounded-lg border px-4 py-2.5 text-sm text-ink outline-none transition-colors focus:border-accent dark:bg-surface-raised-dark dark:text-ink-dark dark:focus:border-accent-dark ${
            error
              ? "border-danger dark:border-danger-dark"
              : "border-hairline dark:border-hairline-dark"
          } ${className ?? ""}`}
          {...rest}
        />
        {error && (
          <span className="text-xs text-danger dark:text-danger-dark">
            {error}
          </span>
        )}
      </div>
    );
  },
);

Input.displayName = "Input";
