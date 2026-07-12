import type { Request, Response, NextFunction } from "express";

const sanitizeObject = (obj: any): any => {
  if (obj && typeof obj === "object") {
    for (const key of Object.keys(obj)) {
      if (key.startsWith("$") || key.includes(".")) {
        delete obj[key];
      } else {
        sanitizeObject(obj[key]);
      }
    }
  }
  return obj;
};

const dedupeQueryParams = (query: Record<string, unknown>) => {
  for (const key of Object.keys(query)) {
    if (Array.isArray(query[key])) {
      const value = query[key] as unknown[];
      query[key] = value[value.length - 1];
    }
  }
};

export const sanitizeInput = (
  req: Request,
  _res: Response,
  next: NextFunction,
) => {
  if (req.body) sanitizeObject(req.body);
  if (req.params) sanitizeObject(req.params);
  if (req.query) dedupeQueryParams(req.query as Record<string, unknown>);
  next();
};
