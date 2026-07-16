import { useCallback, useEffect, useState } from "react";
import { generateQuestions, listPapers, uploadPaper } from "../api/courses";
import type { PastPaper, PaperExamType } from "../types/course";

export function usePapers(courseId: string | undefined) {
  const [papers, setPapers] = useState<PastPaper[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    if (!courseId) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await listPapers(courseId);
      setPapers(data);
    } catch {
      setError("Failed to load papers");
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

  async function upload(payload: {
    year: number;
    semester: number;
    examType: PaperExamType;
    section?: string;
    file: File;
  }) {
    if (!courseId) throw new Error("Missing courseId");
    const paper = await uploadPaper(courseId, payload);
    setPapers((prev) => [paper, ...prev]);
    return paper;
  }

  async function generate(paperId: string) {
    if (!courseId) throw new Error("Missing courseId");
    await generateQuestions(courseId, paperId);
  }

  return { papers, isLoading, error, upload, generate, refetch };
}
