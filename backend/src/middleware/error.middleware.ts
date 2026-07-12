import type { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import { AppError } from "../utils/AppError.js";

const isProd = process.env.NODE_ENV === "production";

const handleCastError = (err: mongoose.Error.CastError) =>
  new AppError(`Invalid ${err.path}: ${err.value}`, 400);

const handleDuplicateKeyError = (err: any) => {
  const field = Object.keys(err.keyValue ?? {})[0] ?? "field";
  const value = err.keyValue?.[field];
  return new AppError(`${field} '${value}' already exists`, 409);
};

const handleValidationError = (err: mongoose.Error.ValidationError) => {
  const message = Object.values(err.errors)
    .map((e) => e.message)
    .join(", ");
  return new AppError(message, 400);
};

const handleJWTError = () =>
  new AppError("Invalid token, please log in again", 401);
const handleJWTExpiredError = () =>
  new AppError("Token expired, please log in again", 401);

const normalizeError = (err: any): AppError => {
  if (err instanceof AppError) return err;

  if (err instanceof mongoose.Error.CastError) return handleCastError(err);
  if (err instanceof mongoose.Error.ValidationError)
    return handleValidationError(err);
  if (err.code === 11000) return handleDuplicateKeyError(err);
  if (err.name === "JsonWebTokenError") return handleJWTError();
  if (err.name === "TokenExpiredError") return handleJWTExpiredError();
  if (err.message === "Not allowed by CORS")
    return new AppError("CORS policy blocked this request", 403);

  return new AppError(isProd ? "Internal server error" : err.message, 500);
};

export const globalErrorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
) => {
  const error = normalizeError(err);

  if (!error.isOperational) {
    console.error("UNEXPECTED ERROR:", err);
  } else if (error.statusCode >= 500) {
    console.error(err);
  }

  res.status(error.statusCode).json({ error: error.message });
};

export const notFoundHandler = (req: Request, res: Response) => {
  res
    .status(404)
    .json({ error: `Route ${req.method} ${req.originalUrl} not found` });
};
