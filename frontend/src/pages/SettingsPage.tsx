import { useEffect, useState } from "react";
import { useAuth } from "../hooks/useAuth";
import {
  getDepartment,
  getProgram,
  getInstitutionName,
} from "../api/hierarchy";
import { getMyEnrollment } from "../api/enrollment";
import type { Department, Faculty, Program } from "../types/hierarchy";
import type { Enrollment } from "../types/enrollment";
import { AppShell } from "../components/layout/AppShell";
import { Card } from "../components/ui/Card";

type DepartmentWithFaculty = Omit<Department, "faculty"> & { faculty: Faculty };
type ProgramWithDepartment = Omit<Program, "department"> & {
  department: DepartmentWithFaculty;
};

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-mono text-ink-muted dark:text-ink-muted-dark">
        {label}
      </p>
      <p className="mt-0.5 text-ink dark:text-ink-dark">{value}</p>
    </div>
  );
}

export function SettingsPage() {
  const { user } = useAuth();
  const isInstructor = user?.role === "instructor";
  const isStudent = user?.role === "student";

  const [institutionName, setInstitutionName] = useState("");
  const [department, setDepartment] = useState<DepartmentWithFaculty | null>(
    null,
  );
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [program, setProgram] = useState<ProgramWithDepartment | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isActive = true;
    (async () => {
      if (!user) return;
      setIsLoading(true);
      try {
        const name = await getInstitutionName(user.institution);
        if (!isActive) return;
        setInstitutionName(name);

        if (isInstructor && user.department) {
          const dept = await getDepartment(user.department);
          if (isActive) setDepartment(dept);
        }

        if (isStudent) {
          const enr = await getMyEnrollment();
          if (!isActive) return;
          setEnrollment(enr);
          if (enr) {
            const programId =
              typeof enr.program === "string" ? enr.program : enr.program.id;
            const prog = await getProgram(programId);
            if (isActive) setProgram(prog);
          }
        }
      } catch (err) {
        console.error("Settings load failed:", err);
      } finally {
        if (isActive) setIsLoading(false);
      }
    })();
    return () => {
      isActive = false;
    };
  }, [user, isInstructor, isStudent]);

  return (
    <AppShell>
      <h1 className="font-display text-2xl font-semibold text-ink dark:text-ink-dark">
        Settings
      </h1>

      <Card className="mt-8">
        <h2 className="font-display text-base font-semibold text-ink dark:text-ink-dark">
          Profile
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Name" value={user?.name ?? ""} />
          <Field label="Email" value={user?.email ?? ""} />
          <Field label="Role" value={user?.role ?? ""} />
          <Field label="Institution" value={institutionName || "…"} />
        </div>
      </Card>

      {isInstructor && (
        <Card className="mt-6">
          <h2 className="font-display text-base font-semibold text-ink dark:text-ink-dark">
            Academic assignment
          </h2>
          {isLoading && (
            <p className="mt-2 text-sm text-ink-secondary dark:text-ink-secondary-dark">
              Loading…
            </p>
          )}
          {!isLoading && department && (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Faculty" value={department.faculty.name} />
              <Field label="Department" value={department.name} />
            </div>
          )}
          {!isLoading && !department && (
            <p className="mt-2 text-sm text-ink-secondary dark:text-ink-secondary-dark">
              Not set yet — you'll be prompted when you visit Courses.
            </p>
          )}
        </Card>
      )}

      {isStudent && (
        <Card className="mt-6">
          <h2 className="font-display text-base font-semibold text-ink dark:text-ink-dark">
            Enrollment
          </h2>
          {isLoading && (
            <p className="mt-2 text-sm text-ink-secondary dark:text-ink-secondary-dark">
              Loading…
            </p>
          )}
          {!isLoading && program && enrollment && (
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Field label="Faculty" value={program.department.faculty.name} />
              <Field label="Department" value={program.department.name} />
              <Field
                label="Program"
                value={`${program.name} (${program.level})`}
              />
              <Field label="Year" value={String(enrollment.year)} />
              <Field label="Semester" value={String(enrollment.semester)} />
            </div>
          )}
          {!isLoading && !enrollment && (
            <p className="mt-2 text-sm text-ink-secondary dark:text-ink-secondary-dark">
              No enrollment found — visit your dashboard to complete setup.
            </p>
          )}
        </Card>
      )}
    </AppShell>
  );
}
