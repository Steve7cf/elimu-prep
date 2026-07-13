import { useCallback, useEffect, useState } from "react";
import { approveQuestion, listQuestions } from "../api/questions";
import type { Question } from "../types/question";

export function useQuestions(courseId: string | undefined) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    if (!courseId) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await listQuestions(courseId);
      setQuestions(data);
    } catch {
      setError("Failed to load questions");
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

  async function approve(questionId: string) {
    if (!courseId) return;
    const updated = await approveQuestion(courseId, questionId);
    setQuestions((prev) =>
      prev.map((q) => (q.id === updated.id ? updated : q)),
    );
  }

  return { questions, isLoading, error, approve, refetch };
}
