import { useState } from "react";
import type React from "react";
import { Link, useNavigate } from "react-router-dom";
import { BookOpen } from "lucide-react";
import { AxiosError } from "axios";
import { useAuth } from "../../hooks/useAuth";
import { Input } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: React.SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      await login({ email, password });
      navigate("/dashboard");
    } catch (err) {
      const message =
        err instanceof AxiosError
          ? (err.response?.data?.message ?? "Invalid email or password.")
          : "Something went wrong. Please try again.";
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas dark:bg-canvas-dark px-6">
      <Card className="w-full max-w-sm bg-white">
        <div className="flex items-center gap-2">
          <BookOpen className="h-6 w-6 text-gold-dark" />
          <span className="font-display text-lg font-semibold text-ink">
            Elimu Prep
          </span>
        </div>

        <h1 className="mt-6 font-display text-xl font-semibold text-ink">
          Welcome back
        </h1>
        <p className="mt-1 text-sm text-slate/60">
          Log in to continue preparing.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error && <p className="text-xs text-danger">{error}</p>}

          <Button type="submit" className="w-full" isLoading={isSubmitting}>
            Log in
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate/60">
          No account?{" "}
          <Link to="/register" className="font-medium text-teal-dark">
            Register
          </Link>
        </p>
      </Card>
    </div>
  );
}
