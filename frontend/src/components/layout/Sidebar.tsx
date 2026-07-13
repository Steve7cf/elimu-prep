import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  FileText,
  ClipboardList,
  BarChart3,
  Trophy,
  User,
  Settings,
  Users,
  Building2,
  CreditCard,
  ScrollText,
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth";

interface NavItem {
  label: string;
  icon: typeof LayoutDashboard;
  path?: string;
}

const studentNav: NavItem[] = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
  { label: "Courses", icon: BookOpen, path: "/courses" },
  { label: "Past papers", icon: FileText },
  { label: "Quizzes", icon: ClipboardList },
  { label: "Analytics", icon: BarChart3 },
  { label: "Leaderboard", icon: Trophy },
  { label: "Profile", icon: User },
  { label: "Settings", icon: Settings },
];

const instructorNav: NavItem[] = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
  { label: "Courses", icon: BookOpen, path: "/courses" },
  { label: "Question bank", icon: ClipboardList },
  { label: "Past papers", icon: FileText },
  { label: "Students", icon: Users },
  { label: "Analytics", icon: BarChart3 },
  { label: "Settings", icon: Settings },
];

const adminNav: NavItem[] = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
  { label: "Users", icon: Users },
  { label: "Institutions", icon: Building2 },
  { label: "Subscriptions", icon: CreditCard },
  { label: "Audit logs", icon: ScrollText },
  { label: "Settings", icon: Settings },
];

export function Sidebar() {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) return null;

  const items =
    user.role === "student"
      ? studentNav
      : user.role === "instructor"
        ? instructorNav
        : adminNav;

  return (
    <aside className="hidden w-56 shrink-0 border-r border-hairline py-8 pr-4 dark:border-hairline-dark md:block">
      <nav className="flex flex-col gap-1">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = item.path && location.pathname.startsWith(item.path);

          if (!item.path) {
            return (
              <span
                key={item.label}
                aria-disabled="true"
                className="flex cursor-not-allowed items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink-muted/50 dark:text-ink-muted-dark/50"
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </span>
            );
          }

          return (
            <Link
              key={item.label}
              to={item.path}
              className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                isActive
                  ? "bg-accent/10 text-accent dark:bg-accent-dark/10 dark:text-accent-dark"
                  : "text-ink-secondary hover:bg-ink/5 hover:text-ink dark:text-ink-secondary-dark dark:hover:bg-ink-dark/5 dark:hover:text-ink-dark"
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
