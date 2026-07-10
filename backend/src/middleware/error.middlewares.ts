import type { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/AppError.js";

const isProd = process.env.NODE_ENV === "production";

export const globalErrorHandler = (
  err: Error | AppError,
  _req: Request,
  res: Response,
  _next: NextFunction,
) => {
  if (err.message === "Not allowed by CORS") {
    return res.status(403).json({ error: "CORS policy blocked this request" });
  }

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ error: err.message });
  }

  console.error(err);

  return res.status(500).json({
    error: isProd ? "Internal server error" : err.message,
  });
};

export const notFoundHandler = (req: Request, res: Response) => {
  res
    .status(404)
    .json({ error: `Route ${req.method} ${req.originalUrl} not found` });
};
