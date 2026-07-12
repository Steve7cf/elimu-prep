import { BookOpen } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-hairline bg-surface py-10 dark:border-hairline-dark dark:bg-canvas-dark">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 text-ink-muted dark:text-ink-muted-dark sm:flex-row">
        <div className="flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-accent dark:text-accent-dark" />
          <span className="font-display text-sm font-semibold text-ink dark:text-ink-dark">
            Elimu Prep
          </span>
        </div>
        <p className="text-xs">
          Built for KIUT students. Scaling across East Africa.
        </p>
      </div>
    </footer>
  );
}
