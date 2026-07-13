import { useEffect, useState } from "react";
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
import {
  listFaculties,
  listDepartments,
  listPrograms,
} from "../../api/hierarchy";
import type { Faculty, Department, Program } from "../../types/hierarchy";
import { AppShell } from "../../components/layout/AppShell";
import { Card } from "../../components/ui/Card";

const LAST_PROGRAM_KEY = "elimu_prep_last_program";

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

      {user.role === "student" && <StudentDashboard />}
      {user.role === "instructor" && <InstructorDashboard />}
      {user.role === "admin" && <AdminDashboard />}
    </AppShell>
  );
}

function StudentDashboard() {
  const { user } = useAuth();
  const { courses, isLoading } = useCourses(
    user?.program,
    user?.currentYear,
    user?.currentSemester,
  );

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
  const { user } = useAuth();
  const [programId, setProgramId] = useState(
    () => localStorage.getItem(LAST_PROGRAM_KEY) ?? "",
  );
  const [isPickingProgram, setIsPickingProgram] = useState(!programId);

  const { courses, isLoading } = useCourses(programId || undefined);

  useEffect(() => {
    if (programId) localStorage.setItem(LAST_PROGRAM_KEY, programId);
  }, [programId]);

  if (isPickingProgram || !programId) {
    return (
      <ProgramPicker
        institutionId={user?.institution}
        onPicked={(id) => {
          setProgramId(id);
          setIsPickingProgram(false);
        }}
      />
    );
  }

  return (
    <div className="mt-8">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-base font-semibold text-ink dark:text-ink-dark">
          Your courses
        </h2>
        <div className="flex items-center gap-4">
          <button
            onClick={() => setIsPickingProgram(true)}
            className="text-sm font-medium text-ink-secondary hover:text-ink dark:text-ink-secondary-dark dark:hover:text-ink-dark"
          >
            Switch program
          </button>
          <Link
            to="/courses"
            className="flex items-center gap-1 text-sm font-medium text-accent dark:text-accent-dark"
          >
            Manage courses
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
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

function ProgramPicker({
  institutionId,
  onPicked,
}: {
  institutionId: string | undefined;
  onPicked: (programId: string) => void;
}) {
  const [faculties, setFaculties] = useState<Faculty[]>([]);
  const [facultyId, setFacultyId] = useState("");
  const [departments, setDepartments] = useState<Department[]>([]);
  const [departmentId, setDepartmentId] = useState("");
  const [programs, setPrograms] = useState<Program[]>([]);

  useEffect(() => {
    let isActive = true;
    Promise.resolve().then(() => {
      if (!institutionId) return;
      listFaculties(institutionId).then((data) => {
        if (isActive) setFaculties(data);
      });
    });
    return () => {
      isActive = false;
    };
  }, [institutionId]);

  useEffect(() => {
    let isActive = true;
    Promise.resolve().then(() => {
      if (!facultyId) {
        setDepartments([]);
        setDepartmentId("");
        return;
      }
      listDepartments(facultyId).then((data) => {
        if (isActive) setDepartments(data);
      });
    });
    return () => {
      isActive = false;
    };
  }, [facultyId]);

  useEffect(() => {
    let isActive = true;
    Promise.resolve().then(() => {
      if (!departmentId) {
        setPrograms([]);
        return;
      }
      listPrograms(departmentId).then((data) => {
        if (isActive) setPrograms(data);
      });
    });
    return () => {
      isActive = false;
    };
  }, [departmentId]);

  return (
    <Card className="mt-8">
      <h2 className="font-display text-base font-semibold text-ink dark:text-ink-dark">
        Which program are you teaching in?
      </h2>
      <p className="mt-1 text-sm text-ink-secondary dark:text-ink-secondary-dark">
        We'll remember this so you land here next time.
      </p>

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <select
          value={facultyId}
          onChange={(e) => setFacultyId(e.target.value)}
          className="rounded-md border border-ink/10 bg-transparent px-3 py-2 text-sm dark:border-ink-dark/10"
        >
          <option value="">Faculty…</option>
          {faculties.map((f) => (
            <option key={f.id} value={f.id}>
              {f.name}
            </option>
          ))}
        </select>

        <select
          value={departmentId}
          onChange={(e) => setDepartmentId(e.target.value)}
          disabled={!facultyId}
          className="rounded-md border border-ink/10 bg-transparent px-3 py-2 text-sm dark:border-ink-dark/10"
        >
          <option value="">Department…</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>

        <select
          onChange={(e) => e.target.value && onPicked(e.target.value)}
          disabled={!departmentId}
          className="rounded-md border border-ink/10 bg-transparent px-3 py-2 text-sm dark:border-ink-dark/10"
        >
          <option value="">Program…</option>
          {programs.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>
    </Card>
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
