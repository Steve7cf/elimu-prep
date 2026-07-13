import { useCallback, useEffect, useState } from "react";
import { AxiosError } from "axios";
import { useAuth } from "../../hooks/useAuth";
import {
  listFaculties,
  listDepartments,
  listPrograms,
  createFaculty,
  createDepartment,
  createProgram,
} from "../../api/hierarchy";
import type {
  Faculty,
  Department,
  Program,
  ProgramLevel,
} from "../../types/hierarchy";
import { Navbar } from "../../components/layout/Navbar";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { runDeferred } from "../../lib/runDeferred";

const levelOptions: { value: ProgramLevel; label: string }[] = [
  { value: "certificate", label: "Certificate" },
  { value: "diploma", label: "Diploma" },
  { value: "bachelor", label: "Bachelor" },
  { value: "master", label: "Master" },
  { value: "phd", label: "PhD" },
];

export function HierarchyPage() {
  const { user } = useAuth();
  const institutionId = user?.institution;

  const [faculties, setFaculties] = useState<Faculty[]>([]);
  const [selectedFacultyId, setSelectedFacultyId] = useState("");
  const [departments, setDepartments] = useState<Department[]>([]);
  const [selectedDepartmentId, setSelectedDepartmentId] = useState("");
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

  const refetchFaculties = useCallback(async () => {
    if (!institutionId) return;
    try {
      const data = await listFaculties(institutionId);
      setFaculties(data);
    } catch (err) {
      const message =
        err instanceof AxiosError
          ? (err.response?.data?.error ?? "Couldn't load faculties.")
          : "Something went wrong.";
      setError(message);
    }
  }, [institutionId]);

  useEffect(() => {
    let isActive = true;
    Promise.resolve().then(() => {
      if (isActive) refetchFaculties();
    });
    return () => {
      isActive = false;
    };
  }, [refetchFaculties]);

  useEffect(
    () =>
      runDeferred(() => {
        if (!selectedFacultyId) {
          setDepartments([]);
          setSelectedDepartmentId("");
          return;
        }
        let cancelled = false;
        listDepartments(selectedFacultyId).then((data) => {
          if (!cancelled) setDepartments(data);
        });
        return () => {
          cancelled = true;
        };
      }),
    [selectedFacultyId],
  );

  useEffect(() => {
    let isActive = true;

    Promise.resolve().then(() => {
      if (!isActive) return;

      if (!selectedDepartmentId) {
        setPrograms([]);
        return;
      }

      listPrograms(selectedDepartmentId).then((data) => {
        if (isActive) setPrograms(data);
      });
    });

    return () => {
      isActive = false;
    };
  }, [selectedDepartmentId]);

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
      const message =
        err instanceof AxiosError
          ? (err.response?.data?.error ?? "Couldn't create faculty.")
          : "Something went wrong.";
      setError(message);
    } finally {
      setIsCreatingFaculty(false);
    }
  };

  const handleCreateDepartment = async () => {
    if (!selectedFacultyId || !departmentName || !departmentCode) return;
    setIsCreatingDepartment(true);
    setError("");
    try {
      const department = await createDepartment({
        name: departmentName,
        code: departmentCode,
        faculty: selectedFacultyId,
      });
      setDepartments((prev) => [...prev, department]);
      setDepartmentName("");
      setDepartmentCode("");
    } catch (err) {
      const message =
        err instanceof AxiosError
          ? (err.response?.data?.error ?? "Couldn't create department.")
          : "Something went wrong.";
      setError(message);
    } finally {
      setIsCreatingDepartment(false);
    }
  };

  const handleCreateProgram = async () => {
    if (!selectedDepartmentId || !programName || !programCode) return;
    setIsCreatingProgram(true);
    setError("");
    try {
      const program = await createProgram({
        name: programName,
        code: programCode,
        level: programLevel,
        department: selectedDepartmentId,
        durationYears: Number(durationYears),
      });
      setPrograms((prev) => [...prev, program]);
      setProgramName("");
      setProgramCode("");
    } catch (err) {
      const message =
        err instanceof AxiosError
          ? (err.response?.data?.error ?? "Couldn't create program.")
          : "Something went wrong.";
      setError(message);
    } finally {
      setIsCreatingProgram(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas dark:bg-canvas-dark">
      <Navbar />
      <div className="mx-auto max-w-4xl px-6 py-12">
        <h1 className="font-display text-2xl font-semibold text-ink dark:text-ink-dark">
          Manage academic structure
        </h1>
        <p className="mt-1 text-sm text-ink-secondary dark:text-ink-secondary-dark">
          Build out faculties, departments, and programs for your institution.
        </p>

        {error && (
          <p className="mt-4 text-sm text-danger dark:text-danger-dark">
            {error}
          </p>
        )}

        <Card className="mt-8">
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
              value={selectedFacultyId}
              onChange={(e) => setSelectedFacultyId(e.target.value)}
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

        {selectedFacultyId && (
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
                value={selectedDepartmentId}
                onChange={(e) => setSelectedDepartmentId(e.target.value)}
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

        {selectedDepartmentId && (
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
                  <li
                    key={p.id}
                    className="text-sm text-ink dark:text-ink-dark"
                  >
                    {p.name} ({p.level})
                  </li>
                ))}
              </ul>
            )}
          </Card>
        )}
      </div>
    </div>
  );
}
