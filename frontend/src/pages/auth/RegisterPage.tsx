import { useEffect, useState } from "react";
import type React from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { BookOpen } from "lucide-react";
import { AxiosError } from "axios";
import { useAuth } from "../../hooks/useAuth";
import {
  listInstitutions,
  listFaculties,
  listDepartments,
  listPrograms,
} from "../../api/hierarchy";
import type {
  Institution,
  Faculty,
  Department,
  Program,
} from "../../types/hierarchy";
import { Input } from "../../components/ui/Input";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import type { UserRole } from "../../types/auth";

const roles: { value: UserRole; label: string }[] = [
  { value: "student", label: "Student" },
  { value: "instructor", label: "Instructor" },
];

type Step =
  | "account"
  | "institution"
  | "faculty"
  | "department"
  | "program"
  | "yearSemester";

function extractMessage(err: unknown, fallback: string): string {
  return err instanceof AxiosError
    ? (err.response?.data?.error ?? fallback)
    : fallback;
}

export function RegisterPage() {
  const { register, user, isLoading } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState<Step>("account");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("student");

  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [institutionId, setInstitutionId] = useState("");

  const [faculties, setFaculties] = useState<Faculty[]>([]);
  const [facultyId, setFacultyId] = useState("");

  const [departments, setDepartments] = useState<Department[]>([]);
  const [departmentId, setDepartmentId] = useState("");

  const [programs, setPrograms] = useState<Program[]>([]);
  const [programId, setProgramId] = useState("");

  const [currentYear, setCurrentYear] = useState("1");
  const [currentSemester, setCurrentSemester] = useState("1");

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

  if (isLoading) return null;
  if (user) return <Navigate to="/dashboard" replace />;

  const handleAccountSubmit = (
    event: React.SyntheticEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    setError("");
    setStep("institution");
  };

  const handleFinalSubmit = async () => {
    setError("");
    setIsSubmitting(true);
    try {
      await register({
        name,
        email,
        password,
        institution: institutionId,
        role,
        ...(role === "instructor" ? { department: departmentId } : {}),
        ...(role === "student"
          ? {
              program: programId,
              currentYear: Number(currentYear),
              currentSemester: Number(currentSemester),
            }
          : {}),
      });
      navigate("/dashboard");
    } catch (err) {
      setError(extractMessage(err, "Could not create your account."));
    } finally {
      setIsSubmitting(false);
    }
  };

  const canFinishAsInstructor =
    role === "instructor" && institutionId && facultyId && departmentId;
  const canFinishAsStudent =
    role === "student" &&
    institutionId &&
    facultyId &&
    departmentId &&
    programId;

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

        {error && (
          <p className="mt-4 text-xs text-danger dark:text-danger-dark">
            {error}
          </p>
        )}

        {step === "account" && (
          <form onSubmit={handleAccountSubmit} className="mt-6 space-y-4">
            <Input
              label="Full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <Input
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Input
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              required
            />

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-ink-secondary dark:text-ink-secondary-dark">
                I am a
              </label>
              <div className="flex gap-2">
                {roles.map((r) => (
                  <button
                    type="button"
                    key={r.value}
                    onClick={() => setRole(r.value)}
                    className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                      role === r.value
                        ? "border-accent bg-accent/10 text-accent dark:border-accent-dark dark:bg-accent-dark/10 dark:text-accent-dark"
                        : "border-hairline text-ink-secondary dark:border-hairline-dark dark:text-ink-secondary-dark"
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            <Button type="submit" className="w-full">
              Continue
            </Button>
          </form>
        )}

        {step === "institution" && (
          <div className="mt-6 space-y-4">
            <div>
              <label className="text-sm font-medium text-ink-secondary dark:text-ink-secondary-dark">
                Institution
              </label>
              <select
                value={institutionId}
                onChange={(e) => setInstitutionId(e.target.value)}
                className="mt-1.5 block w-full rounded-md border border-ink/10 bg-transparent px-3 py-2 text-sm dark:border-ink-dark/10"
              >
                <option value="">Choose your institution…</option>
                {institutions.map((inst) => (
                  <option key={inst.id} value={inst.id}>
                    {inst.shortName}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex gap-2">
              <Button
                variant="secondary"
                className="flex-1"
                onClick={() => setStep("account")}
              >
                Back
              </Button>
              <Button
                className="flex-1"
                disabled={!institutionId}
                onClick={() => setStep("faculty")}
              >
                Continue
              </Button>
            </div>
          </div>
        )}

        {step === "faculty" && (
          <div className="mt-6 space-y-4">
            <div>
              <label className="text-sm font-medium text-ink-secondary dark:text-ink-secondary-dark">
                Faculty
              </label>
              <select
                value={facultyId}
                onChange={(e) => setFacultyId(e.target.value)}
                className="mt-1.5 block w-full rounded-md border border-ink/10 bg-transparent px-3 py-2 text-sm dark:border-ink-dark/10"
              >
                <option value="">Choose your faculty…</option>
                {faculties.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                className="flex-1"
                onClick={() => setStep("institution")}
              >
                Back
              </Button>
              <Button
                className="flex-1"
                disabled={!facultyId}
                onClick={() => setStep("department")}
              >
                Continue
              </Button>
            </div>
          </div>
        )}

        {step === "department" && (
          <div className="mt-6 space-y-4">
            <div>
              <label className="text-sm font-medium text-ink-secondary dark:text-ink-secondary-dark">
                Department
              </label>
              <select
                value={departmentId}
                onChange={(e) => setDepartmentId(e.target.value)}
                className="mt-1.5 block w-full rounded-md border border-ink/10 bg-transparent px-3 py-2 text-sm dark:border-ink-dark/10"
              >
                <option value="">Choose your department…</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                className="flex-1"
                onClick={() => setStep("faculty")}
              >
                Back
              </Button>
              {role === "instructor" ? (
                <Button
                  className="flex-1"
                  disabled={!canFinishAsInstructor}
                  isLoading={isSubmitting}
                  onClick={handleFinalSubmit}
                >
                  Create account
                </Button>
              ) : (
                <Button
                  className="flex-1"
                  disabled={!departmentId}
                  onClick={() => setStep("program")}
                >
                  Continue
                </Button>
              )}
            </div>
          </div>
        )}

        {step === "program" && (
          <div className="mt-6 space-y-4">
            <div>
              <label className="text-sm font-medium text-ink-secondary dark:text-ink-secondary-dark">
                Program
              </label>
              <select
                value={programId}
                onChange={(e) => setProgramId(e.target.value)}
                className="mt-1.5 block w-full rounded-md border border-ink/10 bg-transparent px-3 py-2 text-sm dark:border-ink-dark/10"
              >
                <option value="">Choose your program…</option>
                {programs.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.level})
                  </option>
                ))}
              </select>
            </div>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                className="flex-1"
                onClick={() => setStep("department")}
              >
                Back
              </Button>
              <Button
                className="flex-1"
                disabled={!programId}
                onClick={() => setStep("yearSemester")}
              >
                Continue
              </Button>
            </div>
          </div>
        )}

        {step === "yearSemester" && (
          <div className="mt-6 space-y-4">
            <Input
              label="Current year"
              type="number"
              min={1}
              max={7}
              value={currentYear}
              onChange={(e) => setCurrentYear(e.target.value)}
            />
            <Input
              label="Current semester"
              type="number"
              min={1}
              max={2}
              value={currentSemester}
              onChange={(e) => setCurrentSemester(e.target.value)}
            />
            <div className="flex gap-2">
              <Button
                variant="secondary"
                className="flex-1"
                onClick={() => setStep("program")}
              >
                Back
              </Button>
              <Button
                className="flex-1"
                disabled={!canFinishAsStudent}
                isLoading={isSubmitting}
                onClick={handleFinalSubmit}
              >
                Create account
              </Button>
            </div>
          </div>
        )}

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
