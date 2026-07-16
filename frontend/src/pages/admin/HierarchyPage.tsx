import { useEffect, useState } from "react";
import { AxiosError } from "axios";
import { useAuth } from "../../hooks/useAuth";
import { listFaculties, listDepartments } from "../../api/hierarchy";
import { setMyDepartment } from "../../api/users";
import type { Faculty, Department } from "../../types/hierarchy";
import { AppShell } from "../../components/layout/AppShell";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";

function extractMessage(err: unknown, fallback: string): string {
  return err instanceof AxiosError
    ? (err.response?.data?.error ?? fallback)
    : fallback;
}

export function HierarchyPage() {
  const { user, updateUser } = useAuth();
  const institutionId = user?.institution;
  const alreadySet = Boolean(user?.department);

  const [faculties, setFaculties] = useState<Faculty[]>([]);
  const [facultyId, setFacultyId] = useState("");
  const [departments, setDepartments] = useState<Department[]>([]);
  const [departmentId, setDepartmentId] = useState("");
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const [myDepartment, setMyDepartmentDetail] = useState<Department | null>(
    null,
  );
  const [myFaculty, setMyFacultyDetail] = useState<Faculty | null>(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(alreadySet);

  useEffect(() => {
    let isActive = true;
    Promise.resolve().then(() => {
      if (!institutionId || alreadySet) return;
      listFaculties(institutionId).then((data) => {
        if (isActive) setFaculties(data);
      });
    });
    return () => {
      isActive = false;
    };
  }, [institutionId, alreadySet]);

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

  // Once set, resolve the department's own faculty so we can show the full chain.
  useEffect(() => {
    let isActive = true;
    Promise.resolve().then(async () => {
      if (!alreadySet || !institutionId || !user?.department) return;
      setIsLoadingDetail(true);
      const allFaculties = await listFaculties(institutionId);
      if (!isActive) return;
      for (const faculty of allFaculties) {
        const depts = await listDepartments(faculty.id);
        const match = depts.find((d) => d.id === user.department);
        if (match) {
          if (isActive) {
            setMyDepartmentDetail(match);
            setMyFacultyDetail(faculty);
          }
          break;
        }
      }
      if (isActive) setIsLoadingDetail(false);
    });
    return () => {
      isActive = false;
    };
  }, [alreadySet, institutionId, user?.department]);

  const handleConfirm = async () => {
    if (!departmentId) return;
    setIsSaving(true);
    setError("");
    try {
      const updated = await setMyDepartment(departmentId);
      updateUser(updated);
    } catch (err) {
      setError(extractMessage(err, "Couldn't set your department."));
    } finally {
      setIsSaving(false);
    }
  };

  if (alreadySet) {
    return (
      <AppShell>
        <h1 className="font-display text-2xl font-semibold text-ink dark:text-ink-dark">
          Academic structure
        </h1>

        {isLoadingDetail && (
          <p className="mt-4 text-sm text-ink-secondary dark:text-ink-secondary-dark">
            Loading…
          </p>
        )}

        {!isLoadingDetail && myDepartment && (
          <Card className="mt-8">
            <p className="text-xs font-mono text-ink-muted dark:text-ink-muted-dark">
              Faculty
            </p>
            <p className="mt-1 text-sm font-medium text-ink dark:text-ink-dark">
              {myFaculty?.name ?? "—"}
            </p>
            <p className="mt-4 text-xs font-mono text-ink-muted dark:text-ink-muted-dark">
              Department
            </p>
            <p className="mt-1 text-sm font-medium text-ink dark:text-ink-dark">
              {myDepartment.name}
            </p>
            <p className="mt-6 text-xs text-ink-muted dark:text-ink-muted-dark">
              This can't be changed here. Contact an admin to update it.
            </p>
          </Card>
        )}

        {!isLoadingDetail && !myDepartment && (
          <Card className="mt-8">
            <p className="text-sm text-ink-secondary dark:text-ink-secondary-dark">
              Department is set but couldn't be found — it may have been
              removed. Contact an admin.
            </p>
          </Card>
        )}
      </AppShell>
    );
  }

  return (
    <AppShell>
      <h1 className="font-display text-2xl font-semibold text-ink dark:text-ink-dark">
        Choose your department
      </h1>
      <p className="mt-1 text-sm text-ink-secondary dark:text-ink-secondary-dark">
        This is a one-time setup — you won't be able to change it yourself
        afterward.
      </p>

      {error && (
        <p className="mt-4 text-sm text-danger dark:text-danger-dark">
          {error}
        </p>
      )}

      <Card className="mt-8">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-sm font-medium text-ink-secondary dark:text-ink-secondary-dark">
              Faculty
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
          <div>
            <label className="text-sm font-medium text-ink-secondary dark:text-ink-secondary-dark">
              Department
            </label>
            <select
              value={departmentId}
              onChange={(e) => setDepartmentId(e.target.value)}
              disabled={!facultyId}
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
        </div>
        <Button
          className="mt-4"
          onClick={handleConfirm}
          isLoading={isSaving}
          disabled={!departmentId}
        >
          Confirm department
        </Button>
      </Card>
    </AppShell>
  );
}
