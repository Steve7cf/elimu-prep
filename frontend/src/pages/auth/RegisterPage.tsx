import { useState } from "react";
import type React from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { BookOpen } from "lucide-react";
import { AxiosError } from "axios";
import { useAuth } from "../../hooks/useAuth";
import { Input } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import type { UserRole } from "../../types/auth";

const roles: { value: UserRole; label: string }[] = [
  { value: "student", label: "Student" },
  { value: "instructor", label: "Instructor" },
];

export function RegisterPage() {
  const { register, user, isLoading } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    institution: "",
    role: "student" as UserRole,
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isLoading) return null;
  if (user) return <Navigate to="/dashboard" replace />;

  const updateField =
    (field: keyof typeof form) =>
    (event: React.ChangeEvent<HTMLInputElement>) =>
      setForm((prev) => ({ ...prev, [field]: event.target.value }));

  const handleSubmit = async (event: React.SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      await register(form);
      navigate("/dashboard");
    } catch (err) {
      const message =
        err instanceof AxiosError
          ? (err.response?.data?.message ?? "Could not create your account.")
          : "Something went wrong. Please try again.";
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas dark:bg-canvas-dark px-6 py-12">
      <Card className="w-full max-w-sm">
        <div className="flex items-center gap-2">
          <BookOpen className="h-6 w-6 text-accent dark:text-accent-dark" />
          <span className="font-display text-lg font-semibold text-ink dark:text-ink-dark">
            Elimu Prep
          </span>
        </div>

        <h1 className="mt-6 font-display text-xl font-semibold text-ink dark:text-ink-dark">
          Create your account
        </h1>
        <p className="mt-1 text-sm text-ink-secondary dark:text-ink-secondary-dark">
          Start turning past papers into practice.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <Input
            label="Full name"
            value={form.name}
            onChange={updateField("name")}
            required
          />
          <Input
            label="Email"
            type="email"
            value={form.email}
            onChange={updateField("email")}
            required
          />
          <Input
            label="Password"
            type="password"
            value={form.password}
            onChange={updateField("password")}
            minLength={8}
            required
          />
          <Input
            label="Institution"
            value={form.institution}
            onChange={updateField("institution")}
            required
          />

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-ink-secondary dark:text-ink-secondary-dark">
              I am a
            </label>
            <div className="flex gap-2">
              {roles.map((role) => (
                <button
                  type="button"
                  key={role.value}
                  onClick={() =>
                    setForm((prev) => ({ ...prev, role: role.value }))
                  }
                  className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                    form.role === role.value
                      ? "border-accent bg-accent/10 text-accent dark:border-accent-dark dark:bg-accent-dark/10 dark:text-accent-dark"
                      : "border-hairline text-ink-secondary dark:border-hairline-dark dark:text-ink-secondary-dark"
                  }`}
                >
                  {role.label}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p className="text-xs text-danger dark:text-danger-dark">{error}</p>
          )}

          <Button type="submit" className="w-full" isLoading={isSubmitting}>
            Create account
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-ink-secondary dark:text-ink-secondary-dark">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-medium text-accent dark:text-accent-dark"
          >
            Log in
          </Link>
        </p>
      </Card>
    </div>
  );
}
