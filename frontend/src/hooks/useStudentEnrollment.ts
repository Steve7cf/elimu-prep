import { useCallback, useEffect, useState } from "react";
import { AxiosError } from "axios";
import { getMyEnrollment } from "../api/enrollment"; // adjust path/module name to wherever getMyEnrollment actually lives
import type { Enrollment } from "../types/enrollment";
import { useAuth } from "./useAuth";

/**
 * Fetches the current student's enrollment (program, year, semester).
 * Returns isLoading=false / enrollment=null immediately for non-students,
 * so it's safe to call unconditionally from any page.
 */
export function useStudentEnrollment() {
  const { user } = useAuth();
  const isStudent = user?.role === "student";

  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [isLoading, setIsLoading] = useState(isStudent);
  const [error, setError] = useState<string | null>(null);

  const fetchEnrollment = useCallback(async () => {
    if (!isStudent) {
      setEnrollment(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const data = await getMyEnrollment();
      setEnrollment(data);
    } catch (err) {
      const message =
        err instanceof AxiosError
          ? (err.response?.data?.error ?? "Couldn't load enrollment.")
          : "Something went wrong.";
      setError(message);
      setEnrollment(null);
    } finally {
      setIsLoading(false);
    }
  }, [isStudent]);

  useEffect(() => {
    let isActive = true;
    Promise.resolve().then(() => {
      if (isActive) fetchEnrollment();
    });
    return () => {
      isActive = false;
    };
  }, [fetchEnrollment]);

  // enrollment.program may be a bare ID string or a populated Program object,
  // depending on whether the backend populated it. Normalize to a plain ID.
  const program = enrollment?.program;
  const programId = typeof program === "string" ? program : program?.id;

  return {
    enrollment,
    programId,
    isLoading,
    error,
    refetch: fetchEnrollment,
  };
}
