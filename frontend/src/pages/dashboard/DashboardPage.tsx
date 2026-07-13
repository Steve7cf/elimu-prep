import { Link } from "react-router-dom";
import {
  BookOpen,
  Users,
  ShieldCheck,
  ArrowRight,
  Loader2,
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { useCourses } from "../../hooks/useCourses";
import { Navbar } from "../../components/layout/Navbar";
import { Card } from "../../components/ui/Card";

export function DashboardPage() {
  const { user } = useAuth();

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas dark:bg-canvas-dark">
        <Loader2 className="h-6 w-6 animate-spin text-accent dark:text-accent-dark" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas dark:bg-canvas-dark">
      <Navbar />
      <div className="mx-auto max-w-6xl px-6 py-12">
        <h1 className="font-display text-2xl font-semibold text-ink dark:text-ink-dark">
          Welcome back, {user.name.split(" ")[0]}
        </h1>

        {user.role === "student" && <StudentDashboard />}
        {user.role === "instructor" && <InstructorDashboard />}
        {user.role === "admin" && <AdminDashboard />}
      </div>
    </div>
  );
}

function StudentDashboard() {
  const { courses, isLoading } = useCourses();

  return (
    <div className="mt-8">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-base font-semibold text-ink dark:text-ink-dark">
          Your courses
        </h2>
        <Link
          to="/courses"
          className="flex items-center gap-1 text-sm font-medium text-accent dark:text-accent-dark"
        >
          Browse all
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {isLoading && (
        <p className="mt-4 text-sm text-ink-secondary dark:text-ink-secondary-dark">
          Loading…
        </p>
      )}

      {!isLoading && courses.length === 0 && (
        <Card className="mt-4">
          <p className="text-sm text-ink-secondary dark:text-ink-secondary-dark">
            You haven't joined a course yet.{" "}
            <Link
              to="/courses"
              className="font-medium text-accent dark:text-accent-dark"
            >
              Browse courses
            </Link>{" "}
            to get started.
          </p>
        </Card>
      )}

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {courses.slice(0, 6).map((course) => (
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
  );
}

function InstructorDashboard() {
  const { courses, isLoading } = useCourses();

  return (
    <div className="mt-8">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-base font-semibold text-ink dark:text-ink-dark">
          Your courses
        </h2>
        <Link
          to="/courses"
          className="flex items-center gap-1 text-sm font-medium text-accent dark:text-accent-dark"
        >
          Manage courses
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {isLoading && (
        <p className="mt-4 text-sm text-ink-secondary dark:text-ink-secondary-dark">
          Loading…
        </p>
      )}

      {!isLoading && courses.length === 0 && (
        <Card className="mt-4">
          <p className="text-sm text-ink-secondary dark:text-ink-secondary-dark">
            No courses yet.{" "}
            <Link
              to="/courses"
              className="font-medium text-accent dark:text-accent-dark"
            >
              Create your first course
            </Link>{" "}
            to start uploading past papers.
          </p>
        </Card>
      )}

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {courses.slice(0, 6).map((course) => (
          <Link key={course.id} to={`/courses/${course.id}/question-bank`}>
            <Card className="h-full transition-colors hover:border-accent dark:hover:border-accent-dark">
              <Users className="h-5 w-5 text-accent dark:text-accent-dark" />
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
  );
}

function AdminDashboard() {
  return (
    <div className="mt-8">
      <Card>
        <ShieldCheck className="h-6 w-6 text-accent dark:text-accent-dark" />
        <h2 className="mt-3 font-display text-base font-semibold text-ink dark:text-ink-dark">
          Admin tools
        </h2>
        <p className="mt-2 text-sm text-ink-secondary dark:text-ink-secondary-dark">
          User management, institution analytics, and audit logs land here next.
        </p>
      </Card>
    </div>
  );
}
