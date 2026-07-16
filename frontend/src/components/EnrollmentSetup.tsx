import { useEffect, useState } from "react";
import { listFaculties, listDepartments, listPrograms } from "../api/hierarchy";
import { createMyEnrollment } from "../api/enrollment";
import type { Faculty, Department, Program } from "../types/hierarchy";
import type { Enrollment } from "../types/enrollment";
import { Card } from "./ui/Card";
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";

export function EnrollmentSetup({
  institutionId,
  onDone,
}: {
  institutionId: string | undefined;
  onDone: (enrollment: Enrollment) => void;
}) {
  const [faculties, setFaculties] = useState<Faculty[]>([]);
  const [facultyId, setFacultyId] = useState("");
  const [departments, setDepartments] = useState<Department[]>([]);
  const [departmentId, setDepartmentId] = useState("");
  const [programs, setPrograms] = useState<Program[]>([]);
  const [programId, setProgramId] = useState("");
  const [year, setYear] = useState("1");
  const [semester, setSemester] = useState("1");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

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
        setProgramId("");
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

  const handleSubmit = async () => {
    if (!programId) return;
    setIsSaving(true);
    setError("");
    try {
      const enrollment = await createMyEnrollment({
        program: programId,
        year: Number(year),
        semester: Number(semester),
      });
      onDone(enrollment);
    } catch (err) {
      console.log(err);
      setError("Couldn't save your enrollment. Try again.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card className="mt-8">
      <h2 className="font-display text-base font-semibold text-ink dark:text-ink-dark">
        Complete your enrollment
      </h2>
      <p className="mt-1 text-sm text-ink-secondary dark:text-ink-secondary-dark">
        We need a few details before we can show your courses.
      </p>

      {error && (
        <p className="mt-3 text-sm text-danger dark:text-danger-dark">
          {error}
        </p>
      )}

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
          value={programId}
          onChange={(e) => setProgramId(e.target.value)}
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

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Input
          label="Current year"
          type="number"
          min={1}
          max={7}
          value={year}
          onChange={(e) => setYear(e.target.value)}
        />
        <Input
          label="Current semester"
          type="number"
          min={1}
          max={2}
          value={semester}
          onChange={(e) => setSemester(e.target.value)}
        />
      </div>

      <Button
        className="mt-4"
        onClick={handleSubmit}
        isLoading={isSaving}
        disabled={!programId}
      >
        Save and continue
      </Button>
    </Card>
  );
}
