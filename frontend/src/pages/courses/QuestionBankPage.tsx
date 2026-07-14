import { useCallback, useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { AxiosError } from "axios";
import {
  Sparkles,
  Upload,
  Check,
  FileText,
  Loader2,
  X,
  Search,
  RotateCcw,
  AlertTriangle,
  Inbox,
  ChevronRight,
  Pencil,
  Trash2,
} from "lucide-react";
import {
  getCourse,
  listPapers,
  uploadPaper,
  generateQuestions,
  updatePaper,
  deletePaper,
} from "../../api/courses";
import { listQuestions, approveQuestion } from "../../api/questions";
import type { Course, PastPaper, PaperExamType } from "../../types/course";
import type { Question } from "../../types/question";
import { AppShell } from "../../components/layout/AppShell";
import { Card } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Badge } from "../../components/ui/Badge";
import { Input } from "../../components/ui/Input";

const CURRENT_YEAR = new Date().getFullYear();
const MIN_YEAR = 2000;
const QUESTIONS_PER_PAGE = 10;

type QuestionFilter = "all" | "pending" | "approved";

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

export function QuestionBankPage() {
  const { courseId } = useParams<{ courseId: string }>();

  const [course, setCourse] = useState<Course | null>(null);
  const [papers, setPapers] = useState<PastPaper[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [year, setYear] = useState(String(CURRENT_YEAR));
  const [semester, setSemester] = useState("1");
  const [examType, setExamType] = useState<PaperExamType>("ue");
  const [section, setSection] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [isDragActive, setIsDragActive] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [generatingId, setGeneratingId] = useState<string | null>(null);
  const [approvingId, setApprovingId] = useState<string | null>(null);
  const [selectedQuestionId, setSelectedQuestionId] = useState<string | null>(
    null,
  );

  const [questionFilter, setQuestionFilter] = useState<QuestionFilter>("all");
  const [questionSearch, setQuestionSearch] = useState("");
  const [expandedTopics, setExpandedTopics] = useState<Set<string>>(new Set());
  const [topicPage, setTopicPage] = useState<Record<string, number>>({});

  const fileInputRef = useRef<HTMLInputElement>(null);

  const yearNumber = Number(year);
  const isYearValid =
    year.trim() !== "" &&
    Number.isInteger(yearNumber) &&
    yearNumber >= MIN_YEAR &&
    yearNumber <= CURRENT_YEAR + 1;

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
      setQuestions(questionsData);
      setSelectedQuestionId((prev) =>
        prev && questionsData.some((q) => q.id === prev)
          ? prev
          : (questionsData[0]?.id ?? null),
      );
      setExpandedTopics((prev) => {
        if (prev.size > 0 || questionsData.length === 0) return prev;
        return new Set([questionsData[0].topic]);
      });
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

  useEffect(() => {
    if (!success) return;
    const timer = setTimeout(() => setSuccess(""), 4000);
    return () => clearTimeout(timer);
  }, [success]);

  const pickFile = (candidate: File | null) => {
    if (candidate && candidate.type !== "application/pdf") {
      setError("Only PDF files are supported.");
      return;
    }
    setError("");
    setFile(candidate);
  };

  const [uploadPhase, setUploadPhase] = useState<
    "idle" | "uploading" | "saving"
  >("idle");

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
      setFile(null);
      setSection("");
      if (fileInputRef.current) fileInputRef.current.value = "";
      setSuccess(`Uploaded ${year} paper.`);
      await refetch();
    } catch (err) {
      setError(extractMessage(err, "Upload failed. Try again."));
    } finally {
      setIsUploading(false);
      setUploadPhase("idle");
      setUploadProgress(0);
    }
  };

  const handleGenerate = async (paper: PastPaper) => {
    if (!courseId) return;
    setGeneratingId(paper.id);
    setError("");
    try {
      await generateQuestions(courseId, paper.id);
      setSuccess(`Started question generation for ${paper.year}.`);
      await refetch();
    } catch (err) {
      setError(extractMessage(err, "Couldn't start question generation."));
    } finally {
      setGeneratingId(null);
    }
  };

  const handleApprove = async (questionId: string) => {
    if (!courseId) return;
    setApprovingId(questionId);
    setError("");
    try {
      const updated = await approveQuestion(courseId, questionId);
      setQuestions((prev) =>
        prev.map((q) => (q.id === updated.id ? updated : q)),
      );
      setSuccess("Question approved.");
    } catch (err) {
      setError(extractMessage(err, "Couldn't approve question."));
    } finally {
      setApprovingId(null);
    }
  };

  const selectedQuestion =
    questions.find((q) => q.id === selectedQuestionId) ?? null;

  const approvedCount = questions.filter((q) => q.approved).length;

  const filteredQuestions = questions.filter((q) => {
    if (questionFilter === "approved" && !q.approved) return false;
    if (questionFilter === "pending" && q.approved) return false;
    if (questionSearch.trim()) {
      const needle = questionSearch.trim().toLowerCase();
      return (
        q.text.toLowerCase().includes(needle) ||
        q.topic.toLowerCase().includes(needle)
      );
    }
    return true;
  });

  const topicGroups = Array.from(
    filteredQuestions.reduce((map, q) => {
      if (!map.has(q.topic)) map.set(q.topic, []);
      map.get(q.topic)!.push(q);
      return map;
    }, new Map<string, Question[]>()),
  );

  const isTopicExpanded = (topic: string) =>
    questionSearch.trim() !== "" || expandedTopics.has(topic);

  const toggleTopic = (topic: string) => {
    setExpandedTopics((prev) => {
      const next = new Set(prev);
      if (next.has(topic)) next.delete(topic);
      else next.add(topic);
      return next;
    });
  };

  return (
    <AppShell>
      {isLoading && !course && <LoadingSkeleton />}

      {(error || success) && (
        <div
          role="status"
          className={`mb-6 flex items-center gap-2 rounded-lg border px-4 py-3 text-sm ${
            error
              ? "border-danger/30 bg-danger/5 text-danger dark:border-danger-dark/30 dark:bg-danger-dark/10 dark:text-danger-dark"
              : "border-success/30 bg-success/5 text-success dark:border-success-dark/30 dark:bg-success-dark/10 dark:text-success-dark"
          }`}
        >
          {error ? (
            <AlertTriangle className="h-4 w-4 shrink-0" />
          ) : (
            <Check className="h-4 w-4 shrink-0" />
          )}
          <span>{error || success}</span>
          <button
            onClick={() => (error ? setError("") : setSuccess(""))}
            className="ml-auto text-ink-muted hover:text-ink dark:text-ink-muted-dark dark:hover:text-ink-dark"
            aria-label="Dismiss"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {course && (
        <>
          <h1 className="font-display text-2xl font-semibold text-ink dark:text-ink-dark">
            {course.name} — Question bank
          </h1>

          <Card className="mt-8">
            <h2 className="font-display text-base font-semibold text-ink dark:text-ink-dark">
              Upload a past paper
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-4">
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
                    className={`h-full bg-accent transition-all dark:bg-accent-dark ${
                      uploadPhase === "saving" ? "animate-pulse" : ""
                    }`}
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

          <div className="mt-8">
            <h2 className="font-display text-base font-semibold text-ink dark:text-ink-dark">
              Past papers
            </h2>
            {papers.length === 0 ? (
              <EmptyState
                icon={<Inbox className="h-5 w-5" />}
                text="No past papers yet. Upload one above to get started."
              />
            ) : (
              <div className="mt-3 space-y-2">
                {papers.map((paper) => (
                  <PaperRow
                    key={paper.id}
                    courseId={courseId!}
                    paper={paper}
                    isGenerating={generatingId === paper.id}
                    onGenerate={() => handleGenerate(paper)}
                    onChanged={refetch}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-[320px_1fr]">
            <div>
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-semibold text-ink dark:text-ink-dark">
                  Questions
                </h2>
                <span className="text-xs text-ink-muted dark:text-ink-muted-dark">
                  {approvedCount}/{questions.length} approved
                </span>
              </div>

              {questions.length > 0 && (
                <div className="mt-3 space-y-2">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted dark:text-ink-muted-dark" />
                    <input
                      value={questionSearch}
                      onChange={(e) => setQuestionSearch(e.target.value)}
                      placeholder="Search questions…"
                      className="w-full rounded-lg border border-ink/10 bg-transparent py-1.5 pl-8 pr-3 text-sm text-ink placeholder:text-ink-muted dark:border-ink-dark/10 dark:text-ink-dark dark:placeholder:text-ink-muted-dark"
                    />
                  </div>
                  <div className="flex gap-1">
                    {(["all", "pending", "approved"] as const).map((mode) => (
                      <button
                        key={mode}
                        onClick={() => setQuestionFilter(mode)}
                        className={`rounded-full px-3 py-1 text-xs font-medium capitalize transition-colors ${
                          questionFilter === mode
                            ? "bg-accent text-white dark:bg-accent-dark"
                            : "bg-canvas text-ink-secondary hover:bg-ink/5 dark:bg-surface-raised-dark dark:text-ink-secondary-dark dark:hover:bg-ink-dark/5"
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-3 space-y-2">
                {questions.length === 0 ? (
                  <EmptyState
                    icon={<Sparkles className="h-5 w-5" />}
                    text="No questions yet. Generate some from a past paper above."
                  />
                ) : topicGroups.length === 0 ? (
                  <EmptyState
                    icon={<Search className="h-5 w-5" />}
                    text="No questions match your search or filter."
                  />
                ) : (
                  topicGroups.map(([topic, topicQuestions]) => (
                    <TopicGroup
                      key={topic}
                      topic={topic}
                      questions={topicQuestions}
                      isExpanded={isTopicExpanded(topic)}
                      onToggle={() => toggleTopic(topic)}
                      page={topicPage[topic] ?? 0}
                      onPageChange={(page) =>
                        setTopicPage((prev) => ({ ...prev, [topic]: page }))
                      }
                      selectedQuestionId={selectedQuestionId}
                      onSelect={setSelectedQuestionId}
                    />
                  ))
                )}
              </div>
            </div>

            <div className="lg:sticky lg:top-6 lg:self-start">
              {selectedQuestion ? (
                <Card>
                  <div className="flex items-center justify-between">
                    <p className="font-mono text-xs text-ink-muted dark:text-ink-muted-dark">
                      {selectedQuestion.topic}
                    </p>
                    {selectedQuestion.approved && (
                      <Badge label="Approved" tone="success" />
                    )}
                  </div>
                  <p className="mt-2 text-base text-ink dark:text-ink-dark">
                    {selectedQuestion.text}
                  </p>
                  <div className="mt-4 space-y-2">
                    {selectedQuestion.options.map((opt, i) => (
                      <div
                        key={i}
                        className={`rounded-md border p-2 text-sm ${
                          i === selectedQuestion.correctIndex
                            ? "border-success bg-success/5 dark:border-success-dark"
                            : "border-ink/10 dark:border-ink-dark/10"
                        }`}
                      >
                        {opt}
                      </div>
                    ))}
                  </div>
                  <p className="mt-4 text-sm text-ink-secondary dark:text-ink-secondary-dark">
                    {selectedQuestion.explanation}
                  </p>
                  <div className="mt-4 flex gap-2">
                    {!selectedQuestion.approved && (
                      <Button
                        onClick={() => handleApprove(selectedQuestion.id)}
                        isLoading={approvingId === selectedQuestion.id}
                      >
                        <Check className="h-4 w-4" />
                        Approve
                      </Button>
                    )}
                  </div>
                </Card>
              ) : (
                <p className="text-sm text-ink-secondary dark:text-ink-secondary-dark">
                  Select a question to review it.
                </p>
              )}
            </div>
          </div>
        </>
      )}
    </AppShell>
  );
}

function PaperRow({
  courseId,
  paper,
  isGenerating,
  onGenerate,
  onChanged,
}: {
  courseId: string;
  paper: PastPaper;
  isGenerating: boolean;
  onGenerate: () => void;
  onChanged: () => void;
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [titleDraft, setTitleDraft] = useState(paper.title ?? "");
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const status = isGenerating ? "processing" : paper.processingStatus;

  const statusDisplay = (() => {
    switch (status) {
      case "processing":
        return (
          <span className="flex items-center gap-1.5 text-xs text-accent dark:text-accent-dark">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Generating…
          </span>
        );
      case "completed":
        return (
          <span className="flex items-center gap-1.5 text-xs text-success dark:text-success-dark">
            <Check className="h-3.5 w-3.5" />
            Ready
          </span>
        );
      case "failed":
        return (
          <span className="flex items-center gap-1.5 text-xs text-danger dark:text-danger-dark">
            <AlertTriangle className="h-3.5 w-3.5" />
            Generation failed
          </span>
        );
      default:
        return (
          <span className="text-xs text-ink-muted dark:text-ink-muted-dark">
            Not generated yet
          </span>
        );
    }
  })();

  const buttonLabel =
    status === "failed"
      ? "Retry"
      : status === "completed"
        ? "Regenerate"
        : "Generate";

  const saveTitle = async () => {
    setIsSaving(true);
    try {
      await updatePaper(courseId, paper.id, {
        title: titleDraft.trim() || undefined,
      });
      setIsEditing(false);
      onChanged();
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Delete this paper and all its generated questions?")) return;
    setIsDeleting(true);
    try {
      await deletePaper(courseId, paper.id);
      onChanged();
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Card className="flex items-center justify-between gap-4 py-3">
      <div className="flex items-center gap-3">
        <FileText className="h-4 w-4 shrink-0 text-ink-muted dark:text-ink-muted-dark" />
        <div>
          {isEditing ? (
            <div className="flex items-center gap-2">
              <input
                value={titleDraft}
                onChange={(e) => setTitleDraft(e.target.value)}
                placeholder={`${paper.year} past paper`}
                className="rounded-md border border-ink/10 bg-transparent px-2 py-1 text-sm dark:border-ink-dark/10"
                autoFocus
              />
              <button
                onClick={saveTitle}
                disabled={isSaving}
                aria-label="Save"
                className="text-success dark:text-success-dark"
              >
                <Check className="h-4 w-4" />
              </button>
              <button
                onClick={() => setIsEditing(false)}
                aria-label="Cancel"
                className="text-ink-muted hover:text-ink dark:text-ink-muted-dark dark:hover:text-ink-dark"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <p className="text-sm font-medium text-ink dark:text-ink-dark">
              {paper.title || `${paper.year} past paper`}
            </p>
          )}
          <div className="mt-1 flex items-center gap-2">
            {statusDisplay}
            <a
              href={paper.cloudinaryUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-medium text-accent dark:text-accent-dark"
            >
              View PDF
            </a>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1">
        {!isEditing && (
          <button
            onClick={() => setIsEditing(true)}
            aria-label="Rename"
            className="rounded-md p-1.5 text-ink-muted hover:bg-ink/5 hover:text-ink dark:text-ink-muted-dark dark:hover:bg-ink-dark/5 dark:hover:text-ink-dark"
          >
            <Pencil className="h-4 w-4" />
          </button>
        )}
        <button
          onClick={handleDelete}
          disabled={isDeleting}
          aria-label="Delete"
          className="rounded-md p-1.5 text-danger hover:bg-danger/10 dark:text-danger-dark dark:hover:bg-danger-dark/10"
        >
          <Trash2 className="h-4 w-4" />
        </button>
        {status !== "processing" && (
          <Button variant="secondary" onClick={onGenerate}>
            {status === "failed" ? (
              <RotateCcw className="h-4 w-4" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            {buttonLabel}
          </Button>
        )}
      </div>
    </Card>
  );
}

function TopicGroup({
  topic,
  questions,
  isExpanded,
  onToggle,
  page,
  onPageChange,
  selectedQuestionId,
  onSelect,
}: {
  topic: string;
  questions: Question[];
  isExpanded: boolean;
  onToggle: () => void;
  page: number;
  onPageChange: (page: number) => void;
  selectedQuestionId: string | null;
  onSelect: (id: string) => void;
}) {
  const approvedInTopic = questions.filter((q) => q.approved).length;
  const pageCount = Math.max(
    1,
    Math.ceil(questions.length / QUESTIONS_PER_PAGE),
  );
  const safePage = Math.min(page, pageCount - 1);
  const pageQuestions = questions.slice(
    safePage * QUESTIONS_PER_PAGE,
    safePage * QUESTIONS_PER_PAGE + QUESTIONS_PER_PAGE,
  );

  return (
    <div className="overflow-hidden rounded-lg border border-ink/10 dark:border-ink-dark/10">
      <button
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-2 px-3 py-2.5 text-left transition-colors hover:bg-ink/5 dark:hover:bg-ink-dark/5"
      >
        <span className="flex items-center gap-2">
          <ChevronRight
            className={`h-3.5 w-3.5 shrink-0 text-ink-muted transition-transform dark:text-ink-muted-dark ${
              isExpanded ? "rotate-90" : ""
            }`}
          />
          <span className="font-mono text-sm text-ink dark:text-ink-dark">
            {topic}
          </span>
        </span>
        <span className="shrink-0 text-xs text-ink-muted dark:text-ink-muted-dark">
          {approvedInTopic}/{questions.length}
        </span>
      </button>

      {isExpanded && (
        <div className="space-y-2 border-t border-ink/10 p-2 dark:border-ink-dark/10">
          {pageQuestions.map((q) => (
            <button
              key={q.id}
              onClick={() => onSelect(q.id)}
              className={`block w-full rounded-lg border p-3 text-left text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent ${
                selectedQuestionId === q.id
                  ? "border-accent bg-accent/5 dark:border-accent-dark"
                  : "border-ink/10 hover:border-ink/20 dark:border-ink-dark/10 dark:hover:border-ink-dark/20"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="line-clamp-2 text-ink dark:text-ink-dark">
                  {q.text}
                </p>
                {q.approved && <Badge label="Approved" tone="success" />}
              </div>
            </button>
          ))}

          {pageCount > 1 && (
            <div className="flex items-center justify-between pt-1">
              <button
                onClick={() => onPageChange(Math.max(0, safePage - 1))}
                disabled={safePage === 0}
                className="rounded-md px-2 py-1 text-xs text-ink-secondary hover:bg-ink/5 disabled:opacity-30 disabled:hover:bg-transparent dark:text-ink-secondary-dark dark:hover:bg-ink-dark/5"
              >
                Previous
              </button>
              <span className="text-xs text-ink-muted dark:text-ink-muted-dark">
                Page {safePage + 1} of {pageCount}
              </span>
              <button
                onClick={() =>
                  onPageChange(Math.min(pageCount - 1, safePage + 1))
                }
                disabled={safePage === pageCount - 1}
                className="rounded-md px-2 py-1 text-xs text-ink-secondary hover:bg-ink/5 disabled:opacity-30 disabled:hover:bg-transparent dark:text-ink-secondary-dark dark:hover:bg-ink-dark/5"
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function EmptyState({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="mt-3 flex flex-col items-center gap-2 rounded-lg border border-dashed border-ink/10 px-4 py-8 text-center dark:border-ink-dark/10">
      <span className="text-ink-muted dark:text-ink-muted-dark">{icon}</span>
      <p className="text-sm text-ink-secondary dark:text-ink-secondary-dark">
        {text}
      </p>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-4">
      <div className="h-7 w-64 animate-pulse rounded bg-ink/10 dark:bg-ink-dark/10" />
      <div className="h-32 w-full animate-pulse rounded-lg bg-ink/5 dark:bg-ink-dark/5" />
      <div className="h-20 w-full animate-pulse rounded-lg bg-ink/5 dark:bg-ink-dark/5" />
    </div>
  );
}
