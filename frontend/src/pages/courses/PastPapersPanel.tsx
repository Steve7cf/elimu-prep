import { FileText } from "lucide-react";
import type { PastPaper, PaperStatus } from "../../types/course";
import { Card } from "../../components/ui/Card";
import { Badge } from "../../components/ui/Badge";

const statusTone: Record<
  PaperStatus,
  "neutral" | "success" | "warning" | "danger"
> = {
  pending: "neutral",
  processing: "warning",
  ready: "success",
  failed: "danger",
};

interface PastPapersPanelProps {
  papers: PastPaper[];
}

export function PastPapersPanel({ papers }: PastPapersPanelProps) {
  if (papers.length === 0) {
    return (
      <p className="mt-3 text-sm text-ink-secondary dark:text-ink-secondary-dark">
        No papers uploaded yet.
      </p>
    );
  }

  return (
    <div className="mt-4 space-y-3">
      {papers.map((paper) => {
        return (
          <Card key={paper.id} className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <FileText className="h-5 w-5 text-accent dark:text-accent-dark" />
              <div>
                <p className="text-sm font-medium text-ink dark:text-ink-dark">
                  {paper.year} past paper
                </p>
                <div className="mt-1 flex items-center gap-2">
                  <Badge
                    label={paper.processingStatus}
                    tone={statusTone[paper.processingStatus]}
                  />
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
          </Card>
        );
      })}
    </div>
  );
}
