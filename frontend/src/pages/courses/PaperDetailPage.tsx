import { useCallback, useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { AxiosError } from "axios";
import { ArrowLeft, Check, Sparkles } from "lucide-react";
import { getCourse, getPaper, generateQuestions } from "../../api/courses";
import { approveQuestion } from "../../api/questions";
import { useAuth } from "../../hooks/useAuth";
import type { Course, PastPaper } from "../../types/course";
import { AppShell } from "../../components/layout/AppShell";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Badge } from "../../components/ui/Badge";

function extractMessage(err: unknown, fallback: string): string {
  return err instanceof AxiosError
    ? (err.response?.data?.error ?? fallback)
    : fallback;
}

export function PaperDetailPage() {
  const { courseId, paperId } = useParams<{
    courseId: string;
    paperId: string;
  }>();
  const { user } = useAuth();
  const canManage = user?.role === "instructor" || user?.role === "admin";

  const [course, setCourse] = useState<Course | null>(null);
  const [paper, setPaper] = useState<PastPaper | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState("");
  const [approvingId, setApprovingId] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    if (!courseId || !paperId) return;
    setIsLoading(true);
    setError("");
    try {
      const [courseData, paperData] = await Promise.all([
        getCourse(courseId),
        getPaper(courseId, paperId),
      ]);
      setCourse(courseData);
      setPaper(paperData);
    } catch (err) {
      setError(extractMessage(err, "Couldn't load this paper."));
    } finally {
      setIsLoading(false);
    }
  }, [courseId, paperId]);

  useEffect(() => {
    let isActive = true;
    Promise.resolve().then(() => {
      if (isActive) refetch();
    });
    return () => {
      isActive = false;
    };
  }, [refetch]);

  const handleGenerate = async () => {
    if (!courseId || !paperId) return;
    setIsGenerating(true);
    try {
      await generateQuestions(courseId, paperId);
      await refetch();
    } finally {
      setIsGenerating(false);
    }
  };

  const handleApprove = async (questionId: string) => {
    if (!courseId) return;
    setApprovingId(questionId);
    try {
      await approveQuestion(courseId, questionId);
      await refetch();
    } finally {
      setApprovingId(null);
    }
  };

  const questions = paper?.generatedQuestions ?? [];
  const visibleQuestions = canManage
    ? questions
    : questions.filter((q) => q.approved);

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

      {course && paper && (
        <>
          <Link
            to={
              canManage
                ? `/courses/${courseId}/question-bank`
                : `/courses/${courseId}`
            }
            className="flex items-center gap-1 text-sm font-medium text-ink-secondary hover:text-ink dark:text-ink-secondary-dark dark:hover:text-ink-dark"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to {course.name}
          </Link>

          <h1 className="mt-4 font-display text-2xl font-semibold text-ink dark:text-ink-dark">
            {paper.title || `${paper.year} past paper`}
          </h1>

          {questions.length === 0 ? (
            <Card className="mt-8">
              <p className="text-sm text-ink-secondary dark:text-ink-secondary-dark">
                No questions generated yet for this paper.
              </p>
              {canManage && (
                <Button
                  className="mt-4"
                  onClick={handleGenerate}
                  isLoading={isGenerating}
                >
                  <Sparkles className="h-4 w-4" />
                  Generate questions
                </Button>
              )}
            </Card>
          ) : visibleQuestions.length === 0 ? (
            <Card className="mt-8">
              <p className="text-sm text-ink-secondary dark:text-ink-secondary-dark">
                Questions are generated but not yet approved by your instructor.
              </p>
            </Card>
          ) : (
            <div className="mt-8 space-y-3">
              {visibleQuestions.map((q) => (
                <Card key={q._id}>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-mono text-xs text-ink-muted dark:text-ink-muted-dark">
                        {q.topic}
                      </p>
                      <p className="mt-1 text-sm text-ink dark:text-ink-dark">
                        {q.text}
                      </p>
                    </div>
                    {q.approved ? (
                      <Badge label="Approved" tone="success" />
                    ) : (
                      canManage && (
                        <Button
                          variant="secondary"
                          onClick={() => handleApprove(q._id)}
                          isLoading={approvingId === q._id}
                        >
                          <Check className="h-4 w-4" />
                          Approve
                        </Button>
                      )
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </>
      )}
    </AppShell>
  );
}
