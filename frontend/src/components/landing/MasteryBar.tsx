const segments = [
  { width: "w-10", color: "bg-gold" },
  { width: "w-6", color: "bg-teal" },
  { width: "w-14", color: "bg-gold" },
  { width: "w-4", color: "bg-slate/30" },
  { width: "w-8", color: "bg-teal" },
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
