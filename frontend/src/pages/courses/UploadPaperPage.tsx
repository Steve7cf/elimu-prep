import { useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { AxiosError } from "axios";
import { Upload, FileText, X } from "lucide-react";
import { uploadPaper } from "../../api/courses";
import type { PaperExamType } from "../../types/course";
import { AppShell } from "../../components/layout/AppShell";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";

const CURRENT_YEAR = new Date().getFullYear();
const MIN_YEAR = 2000;

const examTypeOptions: { value: PaperExamType; label: string }[] = [
  { value: "cat1", label: "CAT 1" },
  { value: "cat2", label: "CAT 2" },
  { value: "ue", label: "University Exam (UE)" },
  { value: "assignment", label: "Assignment" },
  { value: "missed_cat", label: "Missed CAT" },
];

function extractMessage(err: unknown, fallback: string): string {
  return err instanceof AxiosError
    ? (err.response?.data?.error ?? fallback)
    : fallback;
}

export function UploadPaperPage() {
  const { courseId } = useParams<{ courseId: string }>();
  const navigate = useNavigate();

  const [year, setYear] = useState(String(CURRENT_YEAR));
  const [semester, setSemester] = useState("1");
  const [examType, setExamType] = useState<PaperExamType>("ue");
  const [section, setSection] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [isDragActive, setIsDragActive] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadPhase, setUploadPhase] = useState<
    "idle" | "uploading" | "saving"
  >("idle");
  const [error, setError] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  const yearNumber = Number(year);
  const isYearValid =
    year.trim() !== "" &&
    Number.isInteger(yearNumber) &&
    yearNumber >= MIN_YEAR &&
    yearNumber <= CURRENT_YEAR + 1;

  const pickFile = (candidate: File | null) => {
    if (candidate && candidate.type !== "application/pdf") {
      setError("Only PDF files are supported.");
      return;
    }
    setError("");
    setFile(candidate);
  };

  const handleUpload = async () => {
    if (!courseId || !file || !isYearValid) return;
    setIsUploading(true);
    setUploadPhase("uploading");
    setUploadProgress(0);
    setError("");
    try {
      await uploadPaper(
        courseId,
        {
          year: yearNumber,
          semester: Number(semester),
          examType,
          section: section.trim() || undefined,
          file,
        },
        (percent) => {
          setUploadProgress(percent);
          if (percent === 100) setUploadPhase("saving");
        },
      );
      navigate(`/courses/${courseId}/question-bank`);
    } catch (err) {
      setError(extractMessage(err, "Upload failed. Try again."));
    } finally {
      setIsUploading(false);
      setUploadPhase("idle");
      setUploadProgress(0);
    }
  };

  return (
    <AppShell>
      <h1 className="font-display text-2xl font-semibold text-ink dark:text-ink-dark">
        Upload a past paper
      </h1>

      {error && (
        <p className="mt-4 text-sm text-danger dark:text-danger-dark">
          {error}
        </p>
      )}

      <Card className="mt-8">
        <div className="grid gap-4 sm:grid-cols-4">
          <Input
            label="Year"
            type="number"
            value={year}
            onChange={(e) => setYear(e.target.value)}
            min={MIN_YEAR}
            max={CURRENT_YEAR + 1}
          />
          <div>
            <label className="text-sm font-medium text-ink-secondary dark:text-ink-secondary-dark">
              Semester
            </label>
            <select
              value={semester}
              onChange={(e) => setSemester(e.target.value)}
              className="mt-1.5 block w-full rounded-md border border-ink/10 bg-transparent px-3 py-2 text-sm dark:border-ink-dark/10"
            >
              <option value="1">1</option>
              <option value="2">2</option>
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-ink-secondary dark:text-ink-secondary-dark">
              Exam type
            </label>
            <select
              value={examType}
              onChange={(e) => setExamType(e.target.value as PaperExamType)}
              className="mt-1.5 block w-full rounded-md border border-ink/10 bg-transparent px-3 py-2 text-sm dark:border-ink-dark/10"
            >
              {examTypeOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <Input
            label="Section (optional)"
            value={section}
            onChange={(e) => setSection(e.target.value)}
            placeholder="A"
          />
        </div>

        <div className="mt-4 flex flex-col gap-1.5">
          <label className="text-sm font-medium text-ink-secondary dark:text-ink-secondary-dark">
            PDF file
          </label>
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragActive(true);
            }}
            onDragLeave={() => setIsDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragActive(false);
              pickFile(e.dataTransfer.files?.[0] ?? null);
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`flex cursor-pointer items-center justify-between rounded-lg border border-dashed px-4 py-3 text-sm transition-colors ${
              isDragActive
                ? "border-accent bg-accent/5 dark:border-accent-dark"
                : "border-ink/15 hover:border-ink/30 dark:border-ink-dark/15 dark:hover:border-ink-dark/30"
            }`}
          >
            {file ? (
              <span className="flex items-center gap-2 text-ink dark:text-ink-dark">
                <FileText className="h-4 w-4 shrink-0" />
                {file.name}
                <span className="text-ink-muted dark:text-ink-muted-dark">
                  ({(file.size / 1024 / 1024).toFixed(1)} MB)
                </span>
              </span>
            ) : (
              <span className="flex items-center gap-2 text-ink-secondary dark:text-ink-secondary-dark">
                <Upload className="h-4 w-4 shrink-0" />
                Drop a PDF here, or click to browse
              </span>
            )}
            {file && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  pickFile(null);
                  if (fileInputRef.current) fileInputRef.current.value = "";
                }}
                aria-label="Remove selected file"
                className="text-ink-muted hover:text-ink dark:text-ink-muted-dark dark:hover:text-ink-dark"
              >
                <X className="h-4 w-4" />
              </button>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf"
              onChange={(e) => pickFile(e.target.files?.[0] ?? null)}
              className="hidden"
            />
          </div>
          {!isYearValid && year.trim() !== "" && (
            <p className="text-xs text-danger dark:text-danger-dark">
              Enter a year between {MIN_YEAR} and {CURRENT_YEAR + 1}.
            </p>
          )}
        </div>

        {isUploading && (
          <div className="mt-4">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-ink/10 dark:bg-ink-dark/10">
              <div
                className={`h-full bg-accent transition-all dark:bg-accent-dark ${uploadPhase === "saving" ? "animate-pulse" : ""}`}
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
            <p className="mt-1 text-xs text-ink-muted dark:text-ink-muted-dark">
              {uploadPhase === "saving"
                ? "Processing…"
                : `Uploading… ${uploadProgress}%`}
            </p>
          </div>
        )}

        <div className="mt-4 flex justify-end">
          <Button
            onClick={handleUpload}
            isLoading={isUploading}
            disabled={!file || !isYearValid}
          >
            <Upload className="h-4 w-4" />
            Upload paper
          </Button>
        </div>
      </Card>
    </AppShell>
  );
}
