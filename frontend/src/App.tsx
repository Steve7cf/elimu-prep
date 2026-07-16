import { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { AuthProvider } from "./context/AuthProvider";
import { ProtectedRoute } from "./routes/ProtectedRoute";
import { ProgramProvider } from "./context/ProgramProvider";

const LandingPage = lazy(() =>
  import("./pages/LandingPage").then((m) => ({ default: m.LandingPage })),
);
const LoginPage = lazy(() =>
  import("./pages/auth/LoginPage").then((m) => ({ default: m.LoginPage })),
);
const RegisterPage = lazy(() =>
  import("./pages/auth/RegisterPage").then((m) => ({
    default: m.RegisterPage,
  })),
);
const DashboardPage = lazy(() =>
  import("./pages/dashboard/DashboardPage").then((m) => ({
    default: m.DashboardPage,
  })),
);
const UploadPaperPage = lazy(() =>
  import("./pages/courses/UploadPaperPage").then((m) => ({
    default: m.UploadPaperPage,
  })),
);

const CoursesPage = lazy(() =>
  import("./pages/courses/CoursesPage").then((m) => ({
    default: m.CoursesPage,
  })),
);
const CourseDetailPage = lazy(() =>
  import("./pages/courses/CourseDetailPage").then((m) => ({
    default: m.CourseDetailPage,
  })),
);
const ComingSoonPage = lazy(() =>
  import("./pages/ComingSoonPage").then((m) => ({ default: m.ComingSoonPage })),
);
const QuestionBankPage = lazy(() =>
  import("./pages/courses/QuestionBankPage").then((m) => ({
    default: m.QuestionBankPage,
  })),
);

const PastPapersPage = lazy(() =>
  import("./pages/PastPapersPage").then((m) => ({ default: m.PastPapersPage })),
);

const PaperDetailPage = lazy(() =>
  import("./pages/courses/PaperDetailPage").then((m) => ({
    default: m.PaperDetailPage,
  })),
);

const AdminHierarchyPage = lazy(() =>
  import("./pages/admin/AdminHierarchyPage").then((m) => ({
    default: m.AdminHierarchyPage,
  })),
);

const SettingsPage = lazy(() =>
  import("./pages/SettingsPage").then((m) => ({ default: m.SettingsPage })),
);

function PageFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas dark:bg-canvas-dark">
      <Loader2 className="h-6 w-6 animate-spin text-accent dark:text-accent-dark" />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ProgramProvider>
          <Suspense fallback={<PageFallback />}>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              <Route element={<ProtectedRoute />}>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/courses" element={<CoursesPage />} />
                <Route
                  path="/courses/:courseId/upload-paper"
                  element={<UploadPaperPage />}
                />
                <Route path="/past-papers" element={<PastPapersPage />} />
                <Route
                  path="/courses/:courseId/papers/:paperId"
                  element={<PaperDetailPage />}
                />

                <Route
                  path="/quizzes"
                  element={<ComingSoonPage title="Quizzes" />}
                />
                <Route
                  path="/analytics"
                  element={<ComingSoonPage title="Analytics" />}
                />
                <Route
                  path="/leaderboard"
                  element={<ComingSoonPage title="Leaderboard" />}
                />
                <Route path="/settings" element={<SettingsPage />} />
                <Route
                  path="/students"
                  element={<ComingSoonPage title="Students" />}
                />
                <Route
                  path="/admin/users"
                  element={<ComingSoonPage title="Users" />}
                />
                <Route
                  path="/admin/subscriptions"
                  element={<ComingSoonPage title="Subscriptions" />}
                />
                <Route
                  path="/admin/audit-logs"
                  element={<ComingSoonPage title="Audit logs" />}
                />
                <Route
                  path="/courses/:courseId"
                  element={<CourseDetailPage />}
                />

                <Route
                  element={
                    <ProtectedRoute allowedRoles={["instructor", "admin"]} />
                  }
                >
                  <Route
                    path="/courses/:courseId/question-bank"
                    element={<QuestionBankPage />}
                  />
                </Route>

                <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
                  <Route
                    path="/admin/institutions"
                    element={<AdminHierarchyPage />}
                  />
                </Route>
              </Route>
            </Routes>
          </Suspense>
        </ProgramProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
