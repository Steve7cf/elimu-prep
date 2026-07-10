import jwt, { type SignOptions } from "jsonwebtoken";

interface AccessPayload {
  id: string;
  role: string;
}

interface RefreshPayload {
  id: string;
  tokenVersion: number;
}

const ACCESS_SECRET = process.env.JWT_SECRET as string;
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET as string;
const ACCESS_EXPIRES_IN = (process.env.JWT_EXPIRES_IN ||
  "15m") as SignOptions["expiresIn"];
const REFRESH_EXPIRES_IN = (process.env.JWT_REFRESH_EXPIRES_IN ||
  "7d") as SignOptions["expiresIn"];

export const signAccessToken = (payload: AccessPayload) =>
  jwt.sign(payload, ACCESS_SECRET, { expiresIn: ACCESS_EXPIRES_IN });

export const signRefreshToken = (payload: RefreshPayload) =>
  jwt.sign(payload, REFRESH_SECRET, { expiresIn: REFRESH_EXPIRES_IN });

export const verifyAccessToken = (token: string) =>
  jwt.verify(token, ACCESS_SECRET) as AccessPayload & {
    iat: number;
    exp: number;
  };

export const verifyRefreshToken = (token: string) =>
  jwt.verify(token, REFRESH_SECRET) as RefreshPayload & {
    iat: number;
    exp: number;
  };
