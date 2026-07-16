import { useState } from "react";
import { Link } from "react-router-dom";
import {
  FileText,
  Pencil,
  Trash2,
  X,
  Check,
  Sparkles,
  RotateCcw,
  Loader2,
} from "lucide-react";
import type { PastPaper, PaperStatus } from "../../types/course";
import { updatePaper, deletePaper, generateQuestions } from "../../api/courses";
import { Card } from "../../components/ui/Card";
import { Badge } from "../../components/ui/Badge";

const statusTone: Record<
  PaperStatus,
  "neutral" | "success" | "warning" | "danger"
> = {
  pending: "neutral",
  processing: "warning",
  completed: "success",
  failed: "danger",
};

interface PastPapersPanelProps {
  courseId: string;
  papers: PastPaper[];
  canManage?: boolean;
  onChanged?: () => void;
}

export function PastPapersPanel({
  courseId,
  papers,
  canManage = false,
  onChanged,
}: PastPapersPanelProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [titleDraft, setTitleDraft] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [generatingId, setGeneratingId] = useState<string | null>(null);

  if (papers.length === 0) {
    return (
      <p className="mt-3 text-sm text-ink-secondary dark:text-ink-secondary-dark">
        No papers uploaded yet.
      </p>
    );
  }

  const startEditing = (paper: PastPaper) => {
    setEditingId(paper.id);
    setTitleDraft(paper.title ?? "");
  };

  const saveTitle = async (paperId: string) => {
    setIsSaving(true);
    try {
      await updatePaper(courseId, paperId, {
        title: titleDraft.trim() || undefined,
      });
      setEditingId(null);
      onChanged?.();
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (paperId: string) => {
    if (!confirm("Delete this paper and all its generated questions?")) return;
    setDeletingId(paperId);
    try {
      await deletePaper(courseId, paperId);
      onChanged?.();
    } finally {
      setDeletingId(null);
    }
  };

  const handleGenerate = async (paperId: string) => {
    setGeneratingId(paperId);
    try {
      await generateQuestions(courseId, paperId);
      onChanged?.();
    } finally {
      setGeneratingId(null);
    }
  };

  return (
    <div className="mt-4 space-y-3">
      {papers.map((paper) => {
        const status =
          generatingId === paper.id ? "processing" : paper.processingStatus;
        const buttonLabel =
          status === "failed"
            ? "Retry"
            : status === "completed"
              ? "Regenerate"
              : "Generate";

        return (
          <Card key={paper.id} className="flex items-center justify-between">
            <Link
              to={`/courses/${courseId}/papers/${paper.id}`}
              className="flex flex-1 items-center gap-3"
            >
              <FileText className="h-5 w-5 text-accent dark:text-accent-dark" />
              <div>
                {editingId === paper.id ? (
                  <div
                    className="flex items-center gap-2"
                    onClick={(e) => e.preventDefault()}
                  >
                    <input
                      value={titleDraft}
                      onChange={(e) => setTitleDraft(e.target.value)}
                      placeholder={`${paper.year} past paper`}
                      className="rounded-md border border-ink/10 bg-transparent px-2 py-1 text-sm dark:border-ink-dark/10"
                      autoFocus
                    />
                    <button
                      onClick={() => saveTitle(paper.id)}
                      disabled={isSaving}
                      aria-label="Save"
                      className="text-success dark:text-success-dark"
                    >
                      <Check className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => setEditingId(null)}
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
                  <Badge
                    label={paper.processingStatus}
                    tone={statusTone[paper.processingStatus]}
                  />
                  <span className="text-xs text-ink-muted dark:text-ink-muted-dark">
                    {paper.examType.toUpperCase()} · Sem {paper.semester}
                  </span>
                </div>
              </div>
            </Link>

            {canManage && editingId !== paper.id && (
              <div className="flex items-center gap-1">
                <button
                  onClick={() => startEditing(paper)}
                  aria-label="Rename"
                  className="rounded-md p-1.5 text-ink-muted hover:bg-ink/5 hover:text-ink dark:text-ink-muted-dark dark:hover:bg-ink-dark/5 dark:hover:text-ink-dark"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handleDelete(paper.id)}
                  disabled={deletingId === paper.id}
                  aria-label="Delete"
                  className="rounded-md p-1.5 text-danger hover:bg-danger/10 dark:text-danger-dark dark:hover:bg-danger-dark/10"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
                {status !== "processing" && (
                  <button
                    onClick={() => handleGenerate(paper.id)}
                    disabled={generatingId === paper.id}
                    className="flex items-center gap-1.5 rounded-md border border-ink/10 px-3 py-1.5 text-xs font-medium text-ink-secondary hover:bg-ink/5 dark:border-ink-dark/10 dark:text-ink-secondary-dark dark:hover:bg-ink-dark/5"
                  >
                    {generatingId === paper.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : status === "failed" ? (
                      <RotateCcw className="h-3.5 w-3.5" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5" />
                    )}
                    {buttonLabel}
                  </button>
                )}
              </div>
            )}
          </Card>
        );
      })}
    </div>
  );
}
