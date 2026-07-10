import jwt from "jsonwebtoken";
import type { SignOptions } from "jsonwebtoken";

interface AccessPayload {
  id: string;
  role: string;
}

interface RefreshPayload {
  id: string;
  tokenVersion: number;
}

export const signAccessToken = (payload: AccessPayload) => {
  const secret = process.env.JWT_SECRET as string;
  const expiresIn = (process.env.JWT_EXPIRES_IN ||
    "15m") as SignOptions["expiresIn"];
  return jwt.sign(payload, secret, { expiresIn });
};

export const signRefreshToken = (payload: RefreshPayload) => {
  const secret = process.env.JWT_REFRESH_SECRET as string;
  const expiresIn = (process.env.JWT_REFRESH_EXPIRES_IN ||
    "7d") as SignOptions["expiresIn"];
  return jwt.sign(payload, secret, { expiresIn });
};

export const verifyAccessToken = (token: string) => {
  const secret = process.env.JWT_SECRET as string;
  return jwt.verify(token, secret) as AccessPayload & {
    iat: number;
    exp: number;
  };
};

export const verifyRefreshToken = (token: string) => {
  const secret = process.env.JWT_REFRESH_SECRET as string;
  return jwt.verify(token, secret) as RefreshPayload & {
    iat: number;
    exp: number;
  };
};
