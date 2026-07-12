import type { ReactNode } from "react";

export function Card({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-2xl border border-hairline bg-surface p-6 shadow-sm dark:border-hairline-dark dark:bg-surface-raised-dark ${className ?? ""}`}
    >
      {children}
    </div>
  );
}
