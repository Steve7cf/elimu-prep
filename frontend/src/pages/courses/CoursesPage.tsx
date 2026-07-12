import type React from "react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Plus, BookOpen, X } from "lucide-react";
import { AxiosError } from "axios";
import { useAuth } from "../../hooks/useAuth";
import { useCourses } from "../../hooks/useCourses";
import { createCourse } from "../../api/courses";
import { Navbar } from "../../components/layout/Navbar";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";

export function CoursesPage() {
  const { user } = useAuth();
  const { courses, isLoading, error, refetch } = useCourses();
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const canCreate = user?.role === "instructor" || user?.role === "admin";

  return (
    <div className="min-h-screen bg-canvas dark:bg-canvas-dark">
      <Navbar />

      <div className="mx-auto max-w-6xl px-6 py-12">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl font-semibold text-ink dark:text-ink-dark">
              Courses
            </h1>
            <p className="mt-1 text-sm text-ink-secondary dark:text-ink-secondary-dark">
              {user?.institution}
            </p>
          </div>
          {canCreate && (
            <Button variant="primary" onClick={() => setIsCreateOpen(true)}>
              <Plus className="h-4 w-4" />
              New course
            </Button>
          )}
        </div>

        {isCreateOpen && (
          <CreateCourseForm
            onClose={() => setIsCreateOpen(false)}
            onCreated={() => {
              setIsCreateOpen(false);
              refetch();
            }}
          />
        )}

        {isLoading && (
          <p className="mt-8 text-sm text-ink-secondary dark:text-ink-secondary-dark">
            Loading courses…
          </p>
        )}

        {error && (
          <p className="mt-8 text-sm text-danger dark:text-danger-dark">
            {error}
          </p>
        )}

        {!isLoading && !error && courses.length === 0 && (
          <Card className="mt-8">
            <p className="text-sm text-ink-secondary dark:text-ink-secondary-dark">
              No courses yet.{" "}
              {canCreate
                ? "Create your first course to get started."
                : "Check back once your instructor adds one."}
            </p>
          </Card>
        )}

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <Link key={course.id} to={`/courses/${course.id}`}>
              <Card className="h-full transition-colors hover:border-accent dark:hover:border-accent-dark">
                <BookOpen className="h-5 w-5 text-accent dark:text-accent-dark" />
                <h3 className="mt-3 font-display text-base font-semibold text-ink dark:text-ink-dark">
                  {course.name}
                </h3>
                <p className="mt-1 font-mono text-xs text-ink-muted dark:text-ink-muted-dark">
                  {course.code}
                </p>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

function CreateCourseForm({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: () => void;
}) {
  const { user } = useAuth();
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: React.SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      await createCourse({ name, code, institution: user?.institution ?? "" });
      onCreated();
    } catch (err) {
      const message =
        err instanceof AxiosError
          ? (err.response?.data?.message ?? "Couldn't create the course.")
          : "Something went wrong.";
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="mt-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-base font-semibold text-ink dark:text-ink-dark">
          New course
        </h2>
        <button
          onClick={onClose}
          aria-label="Close"
          className="text-ink-muted hover:text-ink dark:text-ink-muted-dark dark:hover:text-ink-dark"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-4 grid gap-4 sm:grid-cols-2">
        <Input
          label="Course name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <Input
          label="Course code"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          required
        />

        {error && (
          <p className="text-xs text-danger dark:text-danger-dark sm:col-span-2">
            {error}
          </p>
        )}

        <div className="sm:col-span-2">
          <Button type="submit" isLoading={isSubmitting}>
            Create course
          </Button>
        </div>
      </form>
    </Card>
  );
}
