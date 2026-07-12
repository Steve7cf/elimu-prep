import { useAuth } from "../hooks/useAuth";
import { Link, Navigate } from "react-router-dom";
import {
  BarChart3,
  Flame,
  CheckCircle2,
  FileSearch,
  ClipboardList,
  ShieldCheck,
  GraduationCap,
  Users,
} from "lucide-react";
import { Navbar } from "../components/layout/Navbar";
import { Footer } from "../components/layout/Footer";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { MasteryBar } from "../components/landing/MasteryBar";

const problems = [
  {
    icon: FileSearch,
    title: "Papers scattered everywhere",
    description:
      "Every course has years of past papers buried in group chats and shared drives. Elimu Prep puts them in one place, organized by course and topic.",
  },
  {
    icon: ClipboardList,
    title: "Reading isn't testing",
    description:
      "You can read your notes ten times and still freeze on exam day. Practice under timed, exam-like conditions instead.",
  },
  {
    icon: BarChart3,
    title: "Weak spots hide until it's too late",
    description:
      "Most students find out what they don't know during the exam. See it weeks earlier, with time to fix it.",
  },
];

const roles = [
  {
    icon: GraduationCap,
    title: "Students",
    points: [
      "Timed practice quizzes by course",
      "See exactly which topics need work",
      "Streaks that keep you consistent",
    ],
  },
  {
    icon: Users,
    title: "Instructors",
    points: [
      "Review and approve every question",
      "Assign quizzes to your cohort",
      "See where the whole class is struggling",
    ],
  },
  {
    icon: ShieldCheck,
    title: "Admins",
    points: [
      "Manage users across your institution",
      "Track adoption and outcomes",
      "Full audit history",
    ],
  },
];

export function LandingPage() {
  const { user, isLoading } = useAuth();

  if (isLoading) return null;
  if (user) return <Navigate to="/dashboard" replace />;

  return (
    <div className="min-h-screen bg-canvas dark:bg-canvas-dark">
      <Navbar />

      <section className="mx-auto grid max-w-6xl gap-12 px-6 py-20 lg:grid-cols-2 lg:items-center">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-accent dark:text-accent-dark">
            Built first for KIUT
          </span>
          <h1 className="mt-4 font-display text-4xl font-semibold leading-tight text-ink dark:text-ink-dark sm:text-5xl">
            Walk into the exam
            <br />
            already knowing you're ready.
          </h1>
          <p className="mt-5 max-w-md text-base text-ink-secondary dark:text-ink-secondary-dark">
            Practice with real past papers from your course, track exactly where
            you're weak, and fix it before it costs you marks.
          </p>
          <div className="mt-8 flex items-center gap-4">
            <Link to="/register">
              <Button variant="primary">Start preparing</Button>
            </Link>
            <Link
              to="/login"
              className="text-sm font-medium text-ink-secondary hover:text-ink dark:text-ink-secondary-dark dark:hover:text-ink-dark"
            >
              I already have an account
            </Link>
          </div>
        </div>

        <Card>
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs uppercase tracking-widest text-ink-muted dark:text-ink-muted-dark">
              Data Structures · Quiz 3
            </span>
            <span className="flex items-center gap-1 font-mono text-xs text-accent dark:text-accent-dark">
              <Flame className="h-3.5 w-3.5" />6 day streak
            </span>
          </div>

          <p className="mt-5 text-sm font-medium text-ink dark:text-ink-dark">
            Which data structure gives O(1) average-case lookup time?
          </p>

          <div className="mt-4 space-y-2">
            {["Linked List", "Hash Table", "Binary Search Tree", "Array"].map(
              (option, index) => (
                <div
                  key={option}
                  className={`flex items-center justify-between rounded-lg border px-4 py-2.5 text-sm ${
                    index === 1
                      ? "border-accent bg-accent/5 text-accent dark:border-accent-dark dark:bg-accent-dark/10 dark:text-accent-dark"
                      : "border-hairline text-ink-secondary dark:border-hairline-dark dark:text-ink-secondary-dark"
                  }`}
                >
                  {option}
                  {index === 1 && <CheckCircle2 className="h-4 w-4" />}
                </div>
              ),
            )}
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-hairline pt-4 dark:border-hairline-dark">
            <span className="text-xs text-ink-muted dark:text-ink-muted-dark">
              Topic mastery
            </span>
            <MasteryBar />
          </div>
        </Card>
      </section>

      <section className="border-t border-hairline bg-surface py-20 dark:border-hairline-dark dark:bg-surface-dark">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="font-display text-2xl font-semibold text-ink dark:text-ink-dark">
            Why students fall behind
          </h2>
          <MasteryBar className="mt-3" />
          <div className="mt-10 grid gap-6 sm:grid-cols-3">
            {problems.map(({ icon: Icon, title, description }) => (
              <Card key={title}>
                <Icon className="h-6 w-6 text-accent dark:text-accent-dark" />
                <h3 className="mt-4 font-display text-base font-semibold text-ink dark:text-ink-dark">
                  {title}
                </h3>
                <p className="mt-2 text-sm text-ink-secondary dark:text-ink-secondary-dark">
                  {description}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-hairline bg-canvas py-20 dark:border-hairline-dark dark:bg-canvas-dark">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="font-display text-2xl font-semibold text-ink dark:text-ink-dark">
            Built for every role on campus
          </h2>
          <div className="mt-10 grid gap-6 sm:grid-cols-3">
            {roles.map(({ icon: Icon, title, points }) => (
              <Card key={title}>
                <Icon className="h-6 w-6 text-accent dark:text-accent-dark" />
                <h3 className="mt-4 font-display text-base font-semibold text-ink dark:text-ink-dark">
                  {title}
                </h3>
                <ul className="mt-3 space-y-2">
                  {points.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2 text-sm text-ink-secondary dark:text-ink-secondary-dark"
                    >
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent dark:text-accent-dark" />
                      {point}
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
