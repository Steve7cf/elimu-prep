import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useCourses, useMyCourses } from "../hooks/useCourses";
import { useStudentEnrollment } from "../hooks/useStudentEnrollment";
import { listAllMyPapers } from "../api/courses";
import type { PastPaper } from "../types/course";
import type { Course } from "../types/course";
import { AppShell } from "../components/layout/AppShell";
import { Card } from "../components/ui/Card";

export function PastPapersPage() {
  const { user } = useAuth();
  const isInstructor = user?.role === "instructor" || user?.role === "admin";

  const { programId, isLoading: enrollmentLoading } = useStudentEnrollment();

  const studentCourses = useCourses(
    isInstructor ? undefined : programId,
    user?.currentYear,
    user?.currentSemester,
  );
  const instructorCourses = useMyCourses();

  const courses = isInstructor
    ? instructorCourses.courses
    : studentCourses.courses;
  const coursesLoading = isInstructor
    ? instructorCourses.isLoading
    : studentCourses.isLoading || enrollmentLoading;

  const [papers, setPapers] = useState<PastPaper[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isActive = true;
    Promise.resolve().then(() => {
      if (coursesLoading) return;
      if (courses.length === 0) {
        setPapers([]);
        setIsLoading(false);
        return;
      }
      setIsLoading(true);
      listAllMyPapers(courses.map((c) => c.id)).then((data) => {
        if (isActive) {
          setPapers(data);
          setIsLoading(false);
        }
      });
    });
    return () => {
      isActive = false;
    };
  }, [courses, coursesLoading]);

  const courseById = new Map<string, Course>(courses.map((c) => [c.id, c]));

  return (
    <AppShell>
      <h1 className="font-display text-2xl font-semibold text-ink dark:text-ink-dark">
        Past papers
      </h1>
      <p className="mt-1 text-sm text-ink-secondary dark:text-ink-secondary-dark">
        All papers across {isInstructor ? "your assigned" : "your enrolled"}{" "}
        courses.
      </p>

      {(coursesLoading || isLoading) && (
        <p className="mt-8 text-sm text-ink-secondary dark:text-ink-secondary-dark">
          Loading…
        </p>
      )}

      {!coursesLoading && !isLoading && papers.length === 0 && (
        <Card className="mt-8">
          <p className="text-sm text-ink-secondary dark:text-ink-secondary-dark">
            No past papers yet.
          </p>
        </Card>
      )}

      <div className="mt-8 space-y-3">
        {papers.map((paper) => {
          const course = courseById.get(paper.course);
          return (
            <Link
              key={paper.id}
              to={`/courses/${paper.course}/papers/${paper.id}`}
            >
              <Card className="flex items-center justify-between transition-colors hover:border-accent dark:hover:border-accent-dark">
                <div>
                  <p className="text-sm font-medium text-ink dark:text-ink-dark">
                    {paper.title || `${paper.year} past paper`}
                  </p>
                  <p className="mt-1 text-xs text-ink-muted dark:text-ink-muted-dark">
                    {course?.name ?? "Unknown course"} · {course?.code}
                  </p>
                </div>
                <span className="text-xs font-mono text-ink-muted dark:text-ink-muted-dark">
                  {paper.examType.toUpperCase()}
                </span>
              </Card>
            </Link>
          );
        })}
      </div>
    </AppShell>
  );
}
