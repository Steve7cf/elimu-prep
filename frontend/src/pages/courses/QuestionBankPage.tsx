import { useCallback, useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { AxiosError } from "axios";
import { Upload } from "lucide-react";
import { getCourse, listPapers } from "../../api/courses";
import type { Course, PastPaper } from "../../types/course";
import { AppShell } from "../../components/layout/AppShell";
import { Button } from "../../components/ui/Button";
import { PastPapersPanel } from "./PastPapersPanel";

function extractMessage(err: unknown, fallback: string): string {
  return err instanceof AxiosError
    ? (err.response?.data?.error ?? fallback)
    : fallback;
}

export function QuestionBankPage() {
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
      setError(extractMessage(err, "Couldn't load this course."));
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
          <div className="flex items-center justify-between">
            <h1 className="font-display text-2xl font-semibold text-ink dark:text-ink-dark">
              {course.name} — Papers
            </h1>
            <Link to={`/courses/${courseId}/upload-paper`}>
              <Button>
                <Upload className="h-4 w-4" />
                Upload paper
              </Button>
            </Link>
          </div>

          <PastPapersPanel
            courseId={courseId!}
            papers={papers}
            canManage
            onChanged={refetch}
          />
        </>
      )}
    </AppShell>
  );
}
