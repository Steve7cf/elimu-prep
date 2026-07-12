import { useAuth } from "../../hooks/useAuth";
import { Navbar } from "../../components/layout/Navbar";
import { Card } from "../../components/ui/Card";

export function DashboardPage() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-paper">
      <Navbar />
      <div className="mx-auto max-w-6xl px-6 py-12">
        <Card>
          <p className="text-sm text-slate/60">Signed in as</p>
          <h1 className="mt-1 font-display text-xl font-semibold text-ink">
            {user?.name} · {user?.role}
          </h1>
        </Card>
      </div>
    </div>
  );
}
