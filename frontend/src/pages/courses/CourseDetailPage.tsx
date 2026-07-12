import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { AxiosError } from "axios";
import { FileText, Sparkles, Upload } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import {
  getCourse,
  listPapers,
  uploadPaper,
  generateQuestions,
} from "../../api/courses";
import type { Course, PastPaper } from "../../types/course";
import { Navbar } from "../../components/layout/Navbar";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Badge } from "../../components/ui/Badge";
import { Input } from "../../components/ui/Input";

const statusTone: Record<
  PastPaper["processingStatus"],
  "neutral" | "success" | "warning" | "danger"
> = {
  pending: "neutral",
  processing: "warning",
  ready: "success",
  failed: "danger",
};

export function CourseDetailPage() {
  const { courseId } = useParams<{ courseId: string }>();
  const { user } = useAuth();

  const [course, setCourse] = useState<Course | null>(null);
  const [papers, setPapers] = useState<PastPaper[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [generatingId, setGeneratingId] = useState<string | null>(null);

  const canManage = user?.role === "instructor" || user?.role === "admin";

  const fetchData = useCallback(async () => {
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
          ? (err.response?.data?.message ?? "Couldn't load this course.")
          : "Something went wrong.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    let isActive = true;

    (async () => {
      if (!courseId) return;
      setIsLoading(true);
      setError("");

      try {
        const [courseData, papersData] = await Promise.all([
          getCourse(courseId),
          listPapers(courseId),
        ]);
        if (isActive) {
          setCourse(courseData);
          setPapers(papersData);
        }
      } catch (err) {
        if (isActive) {
          const message =
            err instanceof AxiosError
              ? (err.response?.data?.message ?? "Couldn't load this course.")
              : "Something went wrong.";
          setError(message);
        }
      } finally {
        if (isActive) setIsLoading(false);
      }
    })();

    return () => {
      isActive = false;
    };
  }, [courseId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleUpload = async () => {
    if (!courseId || !file) return;
    setIsUploading(true);
    setError("");

    try {
      await uploadPaper(courseId, Number(year), file);
      setFile(null);
      await fetchData();
    } catch (err) {
      const message =
        err instanceof AxiosError
          ? (err.response?.data?.message ?? "Upload failed.")
          : "Something went wrong.";
      setError(message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleGenerate = async (paperId: string) => {
    if (!courseId) return;
    setGeneratingId(paperId);

    try {
      await generateQuestions(courseId, paperId);
      await fetchData();
    } catch (err) {
      const message =
        err instanceof AxiosError
          ? (err.response?.data?.message ??
            "Couldn't start question generation.")
          : "Something went wrong.";
      setError(message);
    } finally {
      setGeneratingId(null);
    }
  };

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

            {canManage && (
              <Card className="mt-8">
                <h2 className="font-display text-base font-semibold text-ink dark:text-ink-dark">
                  Upload a past paper
                </h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-[120px_1fr_auto] sm:items-end">
                  <Input
                    label="Year"
                    type="number"
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                  />
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-ink-secondary dark:text-ink-secondary-dark">
                      PDF file
                    </label>
                    <input
                      type="file"
                      accept="application/pdf"
                      onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                      className="text-sm text-ink-secondary file:mr-4 file:rounded-lg file:border-0 file:bg-canvas file:px-3 file:py-2 file:text-sm file:font-medium file:text-ink dark:text-ink-secondary-dark dark:file:bg-surface-raised-dark dark:file:text-ink-dark"
                    />
                  </div>
                  <Button
                    onClick={handleUpload}
                    isLoading={isUploading}
                    disabled={!file}
                  >
                    <Upload className="h-4 w-4" />
                    Upload
                  </Button>
                </div>
              </Card>
            )}

            <div className="mt-8">
              <h2 className="font-display text-base font-semibold text-ink dark:text-ink-dark">
                Past papers
              </h2>

              {papers.length === 0 && (
                <p className="mt-3 text-sm text-ink-secondary dark:text-ink-secondary-dark">
                  No papers uploaded yet.
                </p>
              )}

              <div className="mt-4 space-y-3">
                {papers.map((paper) => (
                  <Card
                    key={paper.id}
                    className="flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <FileText className="h-5 w-5 text-accent dark:text-accent-dark" />
                      <div>
                        <p className="text-sm font-medium text-ink dark:text-ink-dark">
                          {paper.year}
                        </p>
                        <Badge
                          label={paper.processingStatus}
                          tone={statusTone[paper.processingStatus]}
                        />
                      </div>
                    </div>

                    {canManage && paper.processingStatus === "ready" && (
                      <Button
                        variant="secondary"
                        onClick={() => handleGenerate(paper.id)}
                        isLoading={generatingId === paper.id}
                      >
                        <Sparkles className="h-4 w-4" />
                        Generate questions
                      </Button>
                    )}
                  </Card>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
