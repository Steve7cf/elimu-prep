import type { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/AppError.js";
import { catchAsync } from "../utils/catchAsync.js";
import { verifyAccessToken } from "../utils/jwt.js";
import { isTokenBlacklisted } from "../utils/tokenBlacklist.js";
import { User } from "../models/User.model.js";
import type { UserRole } from "../models/User.model.js";

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        role: UserRole;
      };
      accessToken?: string;
      tokenExp?: number;
    }
  }
}

export const protect = catchAsync(
  async (req: Request, _res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith("Bearer ")) {
      return next(new AppError("Not authenticated", 401));
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return next(new AppError("Invalid authorization header", 401));
    }

    const blacklisted = await isTokenBlacklisted(token);
    if (blacklisted) {
      return next(new AppError("Token has been revoked", 401));
    }

    let decoded;
    try {
      decoded = verifyAccessToken(token);
    } catch {
      return next(new AppError("Invalid or expired token", 401));
    }

    const user = await User.findById(decoded.id).select("_id role isActive");

    if (!user || !user.isActive) {
      return next(new AppError("User no longer exists or is deactivated", 401));
    }

    req.user = { id: user.id, role: user.role };
    req.accessToken = token;
    req.tokenExp = decoded.exp;
    next();
  },
);

export const restrictTo = (...roles: UserRole[]) => {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(
        new AppError("You do not have permission to perform this action", 403),
      );
    }
    next();
  };
};
