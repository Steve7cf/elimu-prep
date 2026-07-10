import express, {
  type Request,
  type Response,
  type NextFunction,
} from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import mongoSanitize from "express-mongo-sanitize";
import hpp from "hpp";
import cookieParser from "cookie-parser";
import compression from "compression";
import morgan from "morgan";
import dotenv from "dotenv";
import { connectDB } from "./config/db.js";
import { connectRedis } from "./config/redis.js";

dotenv.config();

// ---- Fail fast on missing critical env vars ----
const REQUIRED_ENV = [
  "MONGODB_URI",
  "JWT_SECRET",
  "JWT_REFRESH_SECRET",
  "CLIENT_URL",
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

// ---- Trust proxy (needed on Render/behind a reverse proxy for correct IPs, secure cookies, rate limiting) ----
app.set("trust proxy", 1);

// ---- Security headers ----
app.use(
  helmet({
    contentSecurityPolicy: isProd ? undefined : false, // enable/tune CSP once frontend origins are finalized
    crossOriginResourcePolicy: { policy: "cross-origin" }, // allows Cloudinary-served assets to be embedded
  }),
);

// ---- CORS: explicit allowlist, not a wildcard ----
const allowedOrigins = (process.env.CLIENT_URL || "")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // allow no-origin requests (curl, server-to-server, mobile apps)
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

// ---- Body parsing with sane size limits (prevents payload-based DoS) ----
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(cookieParser());

// ---- Sanitize against NoSQL injection (strips $ and . from req.body/query/params) ----
app.use(
  mongoSanitize({
    replaceWith: "_",
  }),
);

// ---- Prevent HTTP parameter pollution ----
app.use(hpp());

// ---- Compression ----
app.use(compression());

// ---- Logging (dev-friendly, quiet in prod — swap for pino/winston later if needed) ----
app.use(morgan(isProd ? "combined" : "dev"));

// ---- Global rate limiter ----
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  limit: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests, please try again later." },
});
app.use(globalLimiter);

// ---- Stricter limiter for auth routes (brute-force protection) ----
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: { error: "Too many attempts, please try again later." },
});

// ---- Routes ----
// import authRoutes from "./routes/auth.routes.js";
// app.use("/api/auth", authLimiter, authRoutes);

// ---- Health check ----
app.get("/api/health", (_req: Request, res: Response) => {
  res.json({ status: "ok", message: "Elimu Prep API running" });
});

// ---- 404 handler ----
app.use((req: Request, res: Response) => {
  res
    .status(404)
    .json({ error: `Route ${req.method} ${req.originalUrl} not found` });
});

// ---- Centralized error handler (must have 4 args to be recognized by Express) ----
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err.stack);

  if (err.message === "Not allowed by CORS") {
    res.status(403).json({ error: "CORS policy blocked this request" });
    return;
  }

  res.status(500).json({
    error: isProd ? "Internal server error" : err.message,
  });
});

// ---- Startup ----
let server: ReturnType<typeof app.listen>;

const start = async () => {
  try {
    await connectDB();
    await connectRedis();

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

// ---- Graceful shutdown ----
const shutdown = async (signal: string) => {
  console.log(`\n${signal} received. Shutting down gracefully...`);
  if (server) {
    server.close(() => {
      console.log("HTTP server closed.");
      process.exit(0);
    });

    // Force exit if something hangs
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
