import { Link } from "react-router-dom";
import {
  UploadCloud,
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
import { Navigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const problems = [
  {
    icon: FileSearch,
    title: "Scattered past papers",
    description: "No central, organized repository by course or topic.",
  },
  {
    icon: ClipboardList,
    title: "No structured self-testing",
    description: "Reading notes is not the same as exam readiness.",
  },
  {
    icon: BarChart3,
    title: "No feedback loop",
    description: "Students find their weak topics on exam day, not before.",
  },
];

const steps = [
  {
    title: "Upload a past paper",
    description: "PDF goes to Cloudinary and gets parsed instantly.",
  },
  {
    title: "Claude generates questions",
    description: "Structured, topic-tagged questions, held for review.",
  },
  {
    title: "Instructor approves",
    description: "Only vetted questions enter the live question bank.",
  },
  {
    title: "Student takes the quiz",
    description: "Timed, scored, and tracked against weak topics.",
  },
];

const roles = [
  {
    icon: GraduationCap,
    title: "Students",
    points: [
      "Timed AI-generated quizzes",
      "Weak topic analytics",
      "Streaks and leaderboards",
    ],
  },
  {
    icon: Users,
    title: "Instructors",
    points: [
      "Approve AI-generated questions",
      "Assign quizzes to cohorts",
      "Per-student analytics",
    ],
  },
  {
    icon: ShieldCheck,
    title: "Admins",
    points: [
      "User and role management",
      "Institution-level reporting",
      "Audit logs",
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
            Upload the past paper.
            <br />
            Walk into the exam ready.
          </h1>
          <p className="mt-5 max-w-md text-base text-ink-secondary dark:text-ink-secondary-dark">
            Elimu Prep turns scattered past papers into timed, AI-generated
            quizzes and shows you exactly which topics you're weak on before the
            exam does.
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
            The problem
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

      <section className="bg-canvas py-20 dark:bg-canvas-dark">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="font-display text-2xl font-semibold text-ink dark:text-ink-dark">
            How it works
          </h2>
          <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <div key={step.title}>
                <span className="font-mono text-sm text-accent dark:text-accent-dark">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-2 font-display text-base font-semibold text-ink dark:text-ink-dark">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm text-ink-secondary dark:text-ink-secondary-dark">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-hairline bg-surface py-20 dark:border-hairline-dark dark:bg-surface-dark">
        <div className="mx-auto max-w-6xl px-6">
          <h2 className="font-display text-2xl font-semibold text-ink dark:text-ink-dark">
            Built for every role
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
                      <UploadCloud className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent dark:text-accent-dark" />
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
