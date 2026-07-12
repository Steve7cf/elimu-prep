import { BookOpen } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-paper/10 bg-ink py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 text-paper/60 sm:flex-row">
        <div className="flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-gold" />
          <span className="font-display text-sm font-semibold text-paper">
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
