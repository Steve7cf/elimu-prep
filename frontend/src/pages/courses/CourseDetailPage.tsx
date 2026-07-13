import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { AxiosError } from "axios";
import { getCourse, listPapers } from "../../api/courses";
import { listQuestions } from "../../api/questions";
import type { Course, PastPaper } from "../../types/course";
import type { Question } from "../../types/question";
import { Navbar } from "../../components/layout/Navbar";
import { PastPapersPanel } from "./PastPapersPanel";

export function CourseDetailPage() {
  const { courseId } = useParams<{ courseId: string }>();

  const [course, setCourse] = useState<Course | null>(null);
  const [papers, setPapers] = useState<PastPaper[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const refetch = useCallback(async () => {
    if (!courseId) return;
    setIsLoading(true);
    setError("");

    try {
      const [courseData, papersData, questionsData] = await Promise.all([
        getCourse(courseId),
        listPapers(courseId),
        listQuestions(courseId),
      ]);
      setCourse(courseData);
      setPapers(papersData);
      setQuestions(questionsData.filter((q) => q.approved));
    } catch (err) {
      const message =
        err instanceof AxiosError
          ? (err.response?.data?.message ?? "Couldn't load this course.")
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
    <div className="min-h-screen bg-canvas dark:bg-canvas-dark">
      <Navbar />
      <div className="mx-auto max-w-4xl px-6 py-12">
        {isLoading && (
          <p className="text-sm text-ink-secondary dark:text-ink-secondary-dark">
            Loading course…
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
              <PastPapersPanel papers={papers} />
            </div>

            <div className="mt-8">
              <h2 className="font-display text-base font-semibold text-ink dark:text-ink-dark">
                Practice questions
              </h2>
              {questions.length === 0 ? (
                <p className="mt-3 text-sm text-ink-secondary dark:text-ink-secondary-dark">
                  No approved questions yet — check back once your instructor
                  reviews them.
                </p>
              ) : (
                <p className="mt-3 text-sm text-ink-secondary dark:text-ink-secondary-dark">
                  {questions.length} question{questions.length !== 1 ? "s" : ""}{" "}
                  ready. Quiz mode is coming soon.
                </p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
