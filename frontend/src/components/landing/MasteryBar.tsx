const segments = [
  { width: "w-10", color: "bg-accent dark:bg-accent-dark" },
  { width: "w-6", color: "bg-ink-muted dark:bg-ink-muted-dark" },
  { width: "w-14", color: "bg-accent dark:bg-accent-dark" },
  { width: "w-4", color: "bg-hairline dark:bg-hairline-dark" },
  { width: "w-8", color: "bg-ink-muted dark:bg-ink-muted-dark" },
];

export function MasteryBar({ className }: { className?: string }) {
  return (
    <div className={`flex items-center gap-1.5 ${className ?? ""}`}>
      {segments.map((segment, index) => (
        <span
          key={index}
          className={`h-1.5 rounded-full ${segment.width} ${segment.color}`}
        />
      ))}
    </div>
  );
}
