import { useEffect, useState } from "react";
import { AxiosError } from "axios";
import {
  listInstitutions,
  listFaculties,
  listDepartments,
  listPrograms,
  createFaculty,
  createDepartment,
  createProgram,
} from "../../api/hierarchy";
import type {
  Institution,
  Faculty,
  Department,
  Program,
  ProgramLevel,
} from "../../types/hierarchy";
import { AppShell } from "../../components/layout/AppShell";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";

const levelOptions: { value: ProgramLevel; label: string }[] = [
  { value: "certificate", label: "Certificate" },
  { value: "diploma", label: "Diploma" },
  { value: "bachelor", label: "Bachelor" },
  { value: "master", label: "Master" },
  { value: "phd", label: "PhD" },
];

function extractMessage(err: unknown, fallback: string): string {
  return err instanceof AxiosError
    ? (err.response?.data?.error ?? fallback)
    : fallback;
}

export function AdminHierarchyPage() {
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [institutionId, setInstitutionId] = useState("");

  const [faculties, setFaculties] = useState<Faculty[]>([]);
  const [facultyId, setFacultyId] = useState("");
  const [departments, setDepartments] = useState<Department[]>([]);
  const [departmentId, setDepartmentId] = useState("");
  const [programs, setPrograms] = useState<Program[]>([]);

  const [error, setError] = useState("");

  const [facultyName, setFacultyName] = useState("");
  const [facultyCode, setFacultyCode] = useState("");
  const [isCreatingFaculty, setIsCreatingFaculty] = useState(false);

  const [departmentName, setDepartmentName] = useState("");
  const [departmentCode, setDepartmentCode] = useState("");
  const [isCreatingDepartment, setIsCreatingDepartment] = useState(false);

  const [programName, setProgramName] = useState("");
  const [programCode, setProgramCode] = useState("");
  const [programLevel, setProgramLevel] = useState<ProgramLevel>("bachelor");
  const [durationYears, setDurationYears] = useState("3");
  const [isCreatingProgram, setIsCreatingProgram] = useState(false);

  useEffect(() => {
    let isActive = true;
    Promise.resolve().then(() => {
      listInstitutions().then((data) => {
        if (isActive) setInstitutions(data);
      });
    });
    return () => {
      isActive = false;
    };
  }, []);

  useEffect(() => {
    let isActive = true;
    Promise.resolve().then(() => {
      if (!institutionId) {
        setFaculties([]);
        setFacultyId("");
        return;
      }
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

  const handleCreateFaculty = async () => {
    if (!institutionId || !facultyName || !facultyCode) return;
    setIsCreatingFaculty(true);
    setError("");
    try {
      const faculty = await createFaculty({
        name: facultyName,
        code: facultyCode,
        institution: institutionId,
      });
      setFaculties((prev) => [...prev, faculty]);
      setFacultyName("");
      setFacultyCode("");
    } catch (err) {
      setError(extractMessage(err, "Couldn't create faculty."));
    } finally {
      setIsCreatingFaculty(false);
    }
  };

  const handleCreateDepartment = async () => {
    if (!facultyId || !departmentName || !departmentCode) return;
    setIsCreatingDepartment(true);
    setError("");
    try {
      const department = await createDepartment({
        name: departmentName,
        code: departmentCode,
        faculty: facultyId,
      });
      setDepartments((prev) => [...prev, department]);
      setDepartmentName("");
      setDepartmentCode("");
    } catch (err) {
      setError(extractMessage(err, "Couldn't create department."));
    } finally {
      setIsCreatingDepartment(false);
    }
  };

  const handleCreateProgram = async () => {
    if (!departmentId || !programName || !programCode) return;
    setIsCreatingProgram(true);
    setError("");
    try {
      const program = await createProgram({
        name: programName,
        code: programCode,
        level: programLevel,
        department: departmentId,
        durationYears: Number(durationYears),
      });
      setPrograms((prev) => [...prev, program]);
      setProgramName("");
      setProgramCode("");
    } catch (err) {
      setError(extractMessage(err, "Couldn't create program."));
    } finally {
      setIsCreatingProgram(false);
    }
  };

  return (
    <AppShell>
      <h1 className="font-display text-2xl font-semibold text-ink dark:text-ink-dark">
        Institutions
      </h1>
      <p className="mt-1 text-sm text-ink-secondary dark:text-ink-secondary-dark">
        Build out faculties, departments, and programs for any institution.
      </p>

      {error && (
        <p className="mt-4 text-sm text-danger dark:text-danger-dark">
          {error}
        </p>
      )}

      <Card className="mt-8">
        <label className="text-sm font-medium text-ink-secondary dark:text-ink-secondary-dark">
          Institution
        </label>
        <select
          value={institutionId}
          onChange={(e) => setInstitutionId(e.target.value)}
          className="mt-1.5 block w-full rounded-md border border-ink/10 bg-transparent px-3 py-2 text-sm dark:border-ink-dark/10"
        >
          <option value="">Choose an institution…</option>
          {institutions.map((i) => (
            <option key={i.id} value={i.id}>
              {i.shortName} — {i.name}
            </option>
          ))}
        </select>
      </Card>

      {institutionId && (
        <Card className="mt-6">
          <h2 className="font-display text-base font-semibold text-ink dark:text-ink-dark">
            Faculties
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
            <Input
              label="Name"
              value={facultyName}
              onChange={(e) => setFacultyName(e.target.value)}
            />
            <Input
              label="Code"
              value={facultyCode}
              onChange={(e) => setFacultyCode(e.target.value)}
            />
            <Button
              onClick={handleCreateFaculty}
              isLoading={isCreatingFaculty}
              disabled={!facultyName || !facultyCode}
            >
              Add faculty
            </Button>
          </div>
          <div className="mt-4">
            <label className="text-sm font-medium text-ink-secondary dark:text-ink-secondary-dark">
              Select faculty
            </label>
            <select
              value={facultyId}
              onChange={(e) => setFacultyId(e.target.value)}
              className="mt-1.5 block w-full rounded-md border border-ink/10 bg-transparent px-3 py-2 text-sm dark:border-ink-dark/10"
            >
              <option value="">Choose a faculty…</option>
              {faculties.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </div>
        </Card>
      )}

      {facultyId && (
        <Card className="mt-6">
          <h2 className="font-display text-base font-semibold text-ink dark:text-ink-dark">
            Departments
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
            <Input
              label="Name"
              value={departmentName}
              onChange={(e) => setDepartmentName(e.target.value)}
            />
            <Input
              label="Code"
              value={departmentCode}
              onChange={(e) => setDepartmentCode(e.target.value)}
            />
            <Button
              onClick={handleCreateDepartment}
              isLoading={isCreatingDepartment}
              disabled={!departmentName || !departmentCode}
            >
              Add department
            </Button>
          </div>
          <div className="mt-4">
            <label className="text-sm font-medium text-ink-secondary dark:text-ink-secondary-dark">
              Select department
            </label>
            <select
              value={departmentId}
              onChange={(e) => setDepartmentId(e.target.value)}
              className="mt-1.5 block w-full rounded-md border border-ink/10 bg-transparent px-3 py-2 text-sm dark:border-ink-dark/10"
            >
              <option value="">Choose a department…</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
        </Card>
      )}

      {departmentId && (
        <Card className="mt-6">
          <h2 className="font-display text-base font-semibold text-ink dark:text-ink-dark">
            Programs
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Input
              label="Name"
              value={programName}
              onChange={(e) => setProgramName(e.target.value)}
            />
            <Input
              label="Code"
              value={programCode}
              onChange={(e) => setProgramCode(e.target.value)}
            />
            <div>
              <label className="text-sm font-medium text-ink-secondary dark:text-ink-secondary-dark">
                Level
              </label>
              <select
                value={programLevel}
                onChange={(e) =>
                  setProgramLevel(e.target.value as ProgramLevel)
                }
                className="mt-1.5 block w-full rounded-md border border-ink/10 bg-transparent px-3 py-2 text-sm dark:border-ink-dark/10"
              >
                {levelOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
            <Input
              label="Duration (years)"
              type="number"
              value={durationYears}
              onChange={(e) => setDurationYears(e.target.value)}
            />
          </div>
          <Button
            className="mt-4"
            onClick={handleCreateProgram}
            isLoading={isCreatingProgram}
            disabled={!programName || !programCode}
          >
            Add program
          </Button>
          {programs.length > 0 && (
            <ul className="mt-4 space-y-2">
              {programs.map((p) => (
                <li key={p.id} className="text-sm text-ink dark:text-ink-dark">
                  {p.name} ({p.level})
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}
    </AppShell>
  );
}
