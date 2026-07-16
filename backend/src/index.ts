import dotenv from "dotenv";
dotenv.config();

import express, { type Request, type Response } from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import compression from "compression";
import morgan from "morgan";
import { connectDB } from "./config/db.js";
import { connectRedis } from "./config/redis.js";
import { sanitizeInput } from "./middleware/sanitize.middleware.js";
import {
  globalErrorHandler,
  notFoundHandler,
} from "./middleware/error.middleware.js";

const REQUIRED_ENV = [
  "MONGODB_URI",
  "JWT_SECRET",
  "JWT_REFRESH_SECRET",
  "CLIENT_URL",
  "CLOUDINARY_CLOUD_NAME",
  "CLOUDINARY_API_KEY",
  "CLOUDINARY_API_SECRET",
  "GEMINI_API_KEY",
] as const;

for (const key of REQUIRED_ENV) {
  if (!process.env[key]) {
    console.error(`Missing required env var: ${key}`);
    process.exit(1);
  }
}

const app = express();
const PORT = process.env.PORT || 5000;
const isProd = process.env.NODE_ENV === "production";

app.set("trust proxy", 1);

app.use(
  helmet({
    contentSecurityPolicy: isProd ? undefined : false,
    crossOriginResourcePolicy: { policy: "cross-origin" },
  }),
);

const allowedOrigins = (process.env.CLIENT_URL || "")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(cookieParser());
app.use(sanitizeInput);
app.use(compression());
app.use(morgan(isProd ? "combined" : "dev"));

app.get("/api/health", (_req: Request, res: Response) => {
  res.json({ status: "ok", message: "Elimu Prep API running" });
});

let server: ReturnType<typeof app.listen>;

const start = async () => {
  try {
    await connectDB();
    await connectRedis();

    const { globalLimiter } =
      await import("./middleware/rateLimit.middleware.js");
    const { default: authRoutes } = await import("./routes/auth.routes.js");
    const { default: institutionRoutes } =
      await import("./routes/institution.routes.js");
    const { default: facultyRoutes } =
      await import("./routes/faculty.routes.js");
    const { default: departmentRoutes } =
      await import("./routes/department.routes.js");
    const { default: programRoutes } =
      await import("./routes/program.routes.js");
    const { default: courseRoutes } = await import("./routes/course.routes.js");
    const { default: instructorRoutes } =
      await import("./routes/instructor.routes.js");

    const { default: userRoutes } = await import("./routes/user.routes.js");
    const { default: studentRoutes } =
      await import("./routes/student.routes.js");

    app.use(globalLimiter);
    app.use("/api/auth", authRoutes);
    app.use("/api/institutions", institutionRoutes);
    app.use("/api/faculties", facultyRoutes);
    app.use("/api/departments", departmentRoutes);
    app.use("/api/programs", programRoutes);
    app.use("/api/courses", courseRoutes);
    app.use("/api/instructors", instructorRoutes);
    app.use("/api/users", userRoutes);
    app.use("/api/students", studentRoutes);

    app.use(notFoundHandler);
    app.use(globalErrorHandler);

    server = app.listen(PORT, () => {
      console.log(
        `Server running on http://localhost:${PORT} [${process.env.NODE_ENV}]`,
      );
    });
  } catch (err) {
    console.error("Failed to start server:", err);
    process.exit(1);
  }
};

const shutdown = async (signal: string) => {
  console.log(`\n${signal} received. Shutting down gracefully...`);
  if (server) {
    server.close(() => {
      console.log("HTTP server closed.");
      process.exit(0);
    });

    setTimeout(() => {
      console.error("Forced shutdown after timeout.");
      process.exit(1);
    }, 10_000).unref();
  } else {
    process.exit(0);
  }
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

process.on("unhandledRejection", (reason) => {
  console.error("Unhandled Rejection:", reason);
});

process.on("uncaughtException", (err) => {
  console.error("Uncaught Exception:", err);
  process.exit(1);
});

start();
