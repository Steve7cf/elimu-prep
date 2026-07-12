interface BadgeProps {
  label: string;
  tone?: "neutral" | "success" | "warning" | "danger";
}

const tones = {
  neutral:
    "bg-hairline/40 text-ink-secondary dark:bg-hairline-dark/40 dark:text-ink-secondary-dark",
  success:
    "bg-success/10 text-success dark:bg-success-dark/10 dark:text-success-dark",
  warning:
    "bg-accent/10 text-accent dark:bg-accent-dark/10 dark:text-accent-dark",
  danger:
    "bg-danger/10 text-danger dark:bg-danger-dark/10 dark:text-danger-dark",
};

export function Badge({ label, tone = "neutral" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${tones[tone]}`}
    >
      {label}
    </span>
  );
}
