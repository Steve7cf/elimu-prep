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
  path: string;
}

const studentNav: NavItem[] = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
  { label: "Courses", icon: BookOpen, path: "/courses" },
  { label: "Past papers", icon: FileText, path: "/past-papers" },
  { label: "Quizzes", icon: ClipboardList, path: "/quizzes" },
  { label: "Analytics", icon: BarChart3, path: "/analytics" },
  { label: "Leaderboard", icon: Trophy, path: "/leaderboard" },
  { label: "Profile", icon: User, path: "/profile" },
  { label: "Settings", icon: Settings, path: "/settings" },
];

const instructorNav: NavItem[] = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
  { label: "Courses", icon: BookOpen, path: "/courses" },
  { label: "Academic structure", icon: ClipboardList, path: "/hierarchy" },
  { label: "Past papers", icon: FileText, path: "/past-papers" },
  { label: "Students", icon: Users, path: "/students" },
  { label: "Analytics", icon: BarChart3, path: "/analytics" },
  { label: "Settings", icon: Settings, path: "/settings" },
];

const adminNav: NavItem[] = [
  { label: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
  { label: "Users", icon: Users, path: "/admin/users" },
  { label: "Institutions", icon: Building2, path: "/admin/institutions" },
  { label: "Subscriptions", icon: CreditCard, path: "/admin/subscriptions" },
  { label: "Audit logs", icon: ScrollText, path: "/admin/audit-logs" },
  { label: "Settings", icon: Settings, path: "/settings" },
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
          const isActive = location.pathname.startsWith(item.path);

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
