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
const QuestionBankPage = lazy(() =>
  import("./pages/courses/QuestionBankPage").then((m) => ({
    default: m.QuestionBankPage,
  })),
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
                  path="/courses/:courseId"
                  element={<CourseDetailPage />}
                />
                <Route
                  path="/courses/:courseId/question-bank"
                  element={<QuestionBankPage />}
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
              </Route>
            </Routes>
          </Suspense>
        </ProgramProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
