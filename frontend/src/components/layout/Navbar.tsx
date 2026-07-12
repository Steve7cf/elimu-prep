import { Link, useNavigate } from "react-router-dom";
import { BookOpen, LogOut, User as UserIcon } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { Button } from "../ui/Button";
import { ThemeToggle } from "../ui/ThemeToggle";

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <header className="border-b border-hairline bg-surface dark:border-hairline-dark dark:bg-canvas-dark">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link
          to="/"
          className="flex items-center gap-2 text-ink dark:text-ink-dark"
        >
          <BookOpen
            className="h-6 w-6 text-accent dark:text-accent-dark"
            strokeWidth={2}
          />
          <span className="font-display text-lg font-semibold">Elimu Prep</span>
        </Link>

        <nav className="flex items-center gap-4">
          <ThemeToggle />
          {user ? (
            <>
              <span className="hidden items-center gap-2 text-sm text-ink-secondary dark:text-ink-secondary-dark sm:flex">
                <UserIcon className="h-4 w-4" />
                {user.name}
              </span>
              <Button variant="ghost" onClick={handleLogout}>
                <LogOut className="h-4 w-4" />
                Log out
              </Button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-sm font-medium text-ink-secondary hover:text-ink dark:text-ink-secondary-dark dark:hover:text-ink-dark"
              >
                Log in
              </Link>
              <Link to="/register">
                <Button variant="primary">Get started</Button>
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
