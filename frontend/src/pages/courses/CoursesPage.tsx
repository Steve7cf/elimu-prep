import type React from "react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Plus, BookOpen, X } from "lucide-react";
import { AxiosError } from "axios";
import { useAuth } from "../../hooks/useAuth";
import { useCourses } from "../../hooks/useCourses";
import { createCourse } from "../../api/courses";
import {
  listFaculties,
  listDepartments,
  listPrograms,
} from "../../api/hierarchy";
import type { Faculty, Department, Program } from "../../types/hierarchy";
import { AppShell } from "../../components/layout/AppShell";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";

function extractMessage(err: unknown, fallback: string): string {
  return err instanceof AxiosError
    ? (err.response?.data?.error ?? fallback)
    : fallback;
}

export function CoursesPage() {
  const { user } = useAuth();
  const [programId, setProgramId] = useState("");
  const { courses, isLoading, error, refetch } = useCourses(
    programId || undefined,
  );
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const canCreate = user?.role === "instructor" || user?.role === "admin";

  return (
    <AppShell>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink dark:text-ink-dark">
            Courses
          </h1>
        </div>
        {canCreate && (
          <Button variant="primary" onClick={() => setIsCreateOpen(true)}>
            <Plus className="h-4 w-4" />
            New course
          </Button>
        )}
      </div>

      <ProgramSelector
        institutionId={user?.institution}
        value={programId}
        onChange={setProgramId}
      />

      {isCreateOpen && (
        <CreateCourseForm
          institutionId={user?.institution}
          onClose={() => setIsCreateOpen(false)}
          onCreated={() => {
            setIsCreateOpen(false);
            refetch();
          }}
        />
      )}

      {!programId && (
        <Card className="mt-8">
          <p className="text-sm text-ink-secondary dark:text-ink-secondary-dark">
            Select a program above to see its courses.
          </p>
        </Card>
      )}

      {programId && isLoading && (
        <p className="mt-8 text-sm text-ink-secondary dark:text-ink-secondary-dark">
          Loading courses…
        </p>
      )}

      {error && (
        <p className="mt-8 text-sm text-danger dark:text-danger-dark">
          {error}
        </p>
      )}

      {programId && !isLoading && !error && courses.length === 0 && (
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
    </AppShell>
  );
}

function ProgramSelector({
  institutionId,
  value,
  onChange,
}: {
  institutionId: string | undefined;
  value: string;
  onChange: (programId: string) => void;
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
    <div className="mt-6 grid gap-4 sm:grid-cols-3">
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
        value={value}
        onChange={(e) => onChange(e.target.value)}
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
  );
}

function CreateCourseForm({
  institutionId,
  onClose,
  onCreated,
}: {
  institutionId: string | undefined;
  onClose: () => void;
  onCreated: () => void;
}) {
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [programId, setProgramId] = useState("");
  const [yearOfStudy, setYearOfStudy] = useState("1");
  const [semester, setSemester] = useState("1");
  const [creditHours, setCreditHours] = useState("3");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: React.SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      await createCourse({
        name,
        code,
        program: programId,
        yearOfStudy: Number(yearOfStudy),
        semester: Number(semester),
        creditHours: Number(creditHours),
      });
      onCreated();
    } catch (err) {
      setError(extractMessage(err, "Couldn't create the course."));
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

        <div className="sm:col-span-2">
          <label className="text-sm font-medium text-ink-secondary dark:text-ink-secondary-dark">
            Program
          </label>
          <ProgramSelector
            institutionId={institutionId}
            value={programId}
            onChange={setProgramId}
          />
        </div>

        <Input
          label="Year of study"
          type="number"
          min={1}
          max={7}
          value={yearOfStudy}
          onChange={(e) => setYearOfStudy(e.target.value)}
        />
        <Input
          label="Semester"
          type="number"
          min={1}
          max={2}
          value={semester}
          onChange={(e) => setSemester(e.target.value)}
        />
        <Input
          label="Credit hours"
          type="number"
          value={creditHours}
          onChange={(e) => setCreditHours(e.target.value)}
        />

        {error && (
          <p className="text-xs text-danger dark:text-danger-dark sm:col-span-2">
            {error}
          </p>
        )}

        <div className="sm:col-span-2">
          <Button type="submit" isLoading={isSubmitting} disabled={!programId}>
            Create course
          </Button>
        </div>
      </form>
    </Card>
  );
}
