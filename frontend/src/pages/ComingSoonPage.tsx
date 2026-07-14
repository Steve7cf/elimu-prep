import { AppShell } from "../components/layout/AppShell";

export function ComingSoonPage({ title }: { title: string }) {
  return (
    <AppShell>
      <h1 className="font-display text-2xl font-semibold text-ink dark:text-ink-dark">
        {title}
      </h1>
      <p className="mt-2 text-sm text-ink-secondary dark:text-ink-secondary-dark">
        This is coming soon.
      </p>
    </AppShell>
  );
}
