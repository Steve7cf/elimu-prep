import { Link, useNavigate } from "react-router-dom";
import { BookOpen, LogOut, User as UserIcon } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { Button } from "../ui/Button";

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <header className="border-b border-paper/10 bg-ink">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link to="/" className="flex items-center gap-2 text-paper">
          <BookOpen className="h-6 w-6 text-gold" strokeWidth={2} />
          <span className="font-display text-lg font-semibold">Elimu Prep</span>
        </Link>

        <nav className="flex items-center gap-4">
          {user ? (
            <>
              <span className="hidden items-center gap-2 text-sm text-paper/80 sm:flex">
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
                className="text-sm font-medium text-paper/80 hover:text-paper"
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
