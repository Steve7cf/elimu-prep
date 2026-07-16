import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BookOpen,
  FileText,
  Sparkles,
  ShieldCheck,
  Loader2,
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { useCourses, useMyCourses } from "../../hooks/useCourses";
import { listAllMyPapers } from "../../api/courses";
import { getMyEnrollment } from "../../api/enrollment";
import type { Enrollment } from "../../types/enrollment";
import { EnrollmentSetup } from "../../components/EnrollmentSetup";
import { AppShell } from "../../components/layout/AppShell";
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
    <AppShell>
      <h1 className="font-display text-2xl font-semibold text-ink dark:text-ink-dark">
        Welcome back, {user.name.split(" ")[0]}
      </h1>

      {user.role === "student" && <StudentTiles />}
      {user.role === "instructor" && <InstructorTiles />}
      {user.role === "admin" && <AdminTiles />}
    </AppShell>
  );
}

function Tile({
  icon: Icon,
  label,
  value,
  to,
}: {
  icon: typeof BookOpen;
  label: string;
  value: string | number;
  to: string;
}) {
  return (
    <Link to={to}>
      <Card className="h-full transition-colors hover:border-accent dark:hover:border-accent-dark">
        <Icon className="h-5 w-5 text-accent dark:text-accent-dark" />
        <p className="mt-3 font-display text-2xl font-semibold text-ink dark:text-ink-dark">
          {value}
        </p>
        <p className="mt-1 text-sm text-ink-secondary dark:text-ink-secondary-dark">
          {label}
        </p>
      </Card>
    </Link>
  );
}

function StudentTiles() {
  const { user } = useAuth();
  const [enrollment, setEnrollment] = useState<Enrollment | null | undefined>(
    undefined,
  );

  useEffect(() => {
    let isActive = true;
    Promise.resolve().then(() => {
      getMyEnrollment().then((data) => {
        if (isActive) setEnrollment(data);
      });
    });
    return () => {
      isActive = false;
    };
  }, []);

  if (enrollment === undefined) {
    return (
      <p className="mt-8 text-sm text-ink-secondary dark:text-ink-secondary-dark">
        Loading…
      </p>
    );
  }

  if (enrollment === null) {
    return (
      <EnrollmentSetup
        onDone={(e) => setEnrollment(e)}
        institutionId={user?.institution}
      />
    );
  }

  return <StudentTilesInner enrollment={enrollment} />;
}

function StudentTilesInner({ enrollment }: { enrollment: Enrollment }) {
  const { courses, isLoading: coursesLoading } = useCourses(
    enrollment.program,
    enrollment.year,
    enrollment.semester,
  );
  const [paperCount, setPaperCount] = useState<number | null>(null);

  useEffect(() => {
    let isActive = true;
    Promise.resolve().then(() => {
      if (courses.length === 0) return;
      listAllMyPapers(courses.map((c) => c.id)).then((papers) => {
        if (isActive) setPaperCount(papers.length);
      });
    });
    return () => {
      isActive = false;
    };
  }, [courses]);

  return (
    <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <Tile
        icon={BookOpen}
        label="Courses this semester"
        value={coursesLoading ? "…" : courses.length}
        to="/past-papers"
      />
      <Tile
        icon={FileText}
        label="Past papers available"
        value={paperCount ?? "…"}
        to="/past-papers"
      />
    </div>
  );
}

function InstructorTiles() {
  const { courses, isLoading: coursesLoading } = useMyCourses();
  const [paperCount, setPaperCount] = useState<number | null>(null);

  useEffect(() => {
    let isActive = true;
    Promise.resolve().then(() => {
      if (courses.length === 0) return;
      listAllMyPapers(courses.map((c) => c.id)).then((papers) => {
        if (isActive) setPaperCount(papers.length);
      });
    });
    return () => {
      isActive = false;
    };
  }, [courses]);

  return (
    <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <Tile
        icon={BookOpen}
        label="Assigned courses"
        value={coursesLoading ? "…" : courses.length}
        to="/courses"
      />
      <Tile
        icon={FileText}
        label="Uploaded papers"
        value={paperCount ?? "…"}
        to="/past-papers"
      />
      <Tile
        icon={Sparkles}
        label="Review questions"
        value="Go to bank"
        to="/courses"
      />
    </div>
  );
}

function AdminTiles() {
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
