import type { Request, Response, NextFunction } from "express";
import { catchAsync } from "../utils/catchAsync.js";
import { AppError } from "../utils/AppError.js";
import { blacklistCurrentToken } from "../utils/tokenBlacklist.js";
import {
  setRefreshCookie,
  clearRefreshCookie,
  REFRESH_COOKIE_NAME,
} from "../utils/cookie.js";
import {
  registerUser,
  loginUser,
  refreshUserToken,
  revokeUserSessions,
} from "../services/auth.service.js";

export const register = catchAsync(async (req: Request, res: Response) => {
  const { user, accessToken, refreshToken } = await registerUser(req.body);
  setRefreshCookie(res, refreshToken);
  res.status(201).json({ accessToken, user });
});

export const login = catchAsync(async (req: Request, res: Response) => {
  const { user, accessToken, refreshToken } = await loginUser(req.body);
  setRefreshCookie(res, refreshToken);
  res.status(200).json({ accessToken, user });
});

export const refresh = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    const token = req.cookies?.[REFRESH_COOKIE_NAME];

    if (!token) {
      return next(new AppError("No refresh token provided", 401));
    }

    const { accessToken, refreshToken } = await refreshUserToken(token);
    setRefreshCookie(res, refreshToken);
    res.status(200).json({ accessToken });
  },
);

export const logout = catchAsync(async (req: Request, res: Response) => {
  await blacklistCurrentToken(req);
  clearRefreshCookie(res);
  res.status(204).send();
});

export const logoutAllDevices = catchAsync(
  async (req: Request, res: Response) => {
    await blacklistCurrentToken(req);
    await revokeUserSessions(req.user!.id);
    clearRefreshCookie(res);
    res.status(204).send();
  },
);
