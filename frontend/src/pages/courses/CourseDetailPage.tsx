import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { AxiosError } from "axios";
import { getCourse, listPapers } from "../../api/courses";
import type { Course, PastPaper } from "../../types/course";
import { AppShell } from "../../components/layout/AppShell";
import { PastPapersPanel } from "./PastPapersPanel";

export function CourseDetailPage() {
  const { courseId } = useParams<{ courseId: string }>();

  const [course, setCourse] = useState<Course | null>(null);
  const [papers, setPapers] = useState<PastPaper[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const refetch = useCallback(async () => {
    if (!courseId) return;
    setIsLoading(true);
    setError("");
    try {
      const [courseData, papersData] = await Promise.all([
        getCourse(courseId),
        listPapers(courseId),
      ]);
      setCourse(courseData);
      setPapers(papersData);
    } catch (err) {
      const message =
        err instanceof AxiosError
          ? (err.response?.data?.error ?? "Couldn't load this course.")
          : "Something went wrong.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    let isActive = true;
    Promise.resolve().then(() => {
      if (isActive) refetch();
    });
    return () => {
      isActive = false;
    };
  }, [refetch]);

  return (
    <AppShell>
      {isLoading && (
        <p className="text-sm text-ink-secondary dark:text-ink-secondary-dark">
          Loading…
        </p>
      )}
      {error && (
        <p className="text-sm text-danger dark:text-danger-dark">{error}</p>
      )}

      {course && (
        <>
          <h1 className="font-display text-2xl font-semibold text-ink dark:text-ink-dark">
            {course.name}
          </h1>
          <p className="mt-1 font-mono text-sm text-ink-muted dark:text-ink-muted-dark">
            {course.code}
          </p>

          <div className="mt-8">
            <h2 className="font-display text-base font-semibold text-ink dark:text-ink-dark">
              Past papers
            </h2>
            <PastPapersPanel courseId={courseId!} papers={papers} />
          </div>
        </>
      )}
    </AppShell>
  );
}
