import { useCallback, useEffect, useState } from "react";
import { AxiosError } from "axios";
import type { Course } from "../types/course";
import { listCourses, listMyCourses } from "../api/courses";

export function useCourses(
  program: string | undefined,
  yearOfStudy?: number,
  semester?: number,
) {
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCourses = useCallback(async () => {
    if (!program) {
      setCourses([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);

    try {
      const data = await listCourses(program, { yearOfStudy, semester });
      setCourses(data);
    } catch (err) {
      const message =
        err instanceof AxiosError
          ? (err.response?.data?.error ?? "Couldn't load courses.")
          : "Something went wrong.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, [program, yearOfStudy, semester]);

  useEffect(() => {
    let isActive = true;
    Promise.resolve().then(() => {
      if (isActive) fetchCourses();
    });
    return () => {
      isActive = false;
    };
  }, [fetchCourses]);

  return { courses, isLoading, error, refetch: fetchCourses };
}

export function useMyCourses(yearOfStudy?: number, semester?: number) {
  const [courses, setCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCourses = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const data = await listMyCourses({ yearOfStudy, semester });
      setCourses(data);
    } catch (err) {
      const message =
        err instanceof AxiosError
          ? (err.response?.data?.error ?? "Couldn't load your courses.")
          : "Something went wrong.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, [yearOfStudy, semester]);

  useEffect(() => {
    let isActive = true;
    Promise.resolve().then(() => {
      if (isActive) fetchCourses();
    });
    return () => {
      isActive = false;
    };
  }, [fetchCourses]);

  return { courses, isLoading, error, refetch: fetchCourses };
}
