import type { Request } from "express";
import { redisClient } from "../config/redis.js";
import { verifyAccessToken } from "./jwt.js";

const BLACKLIST_PREFIX = "bl:token:";

export const blacklistToken = async (
  token: string,
  expiresInSeconds: number,
) => {
  if (expiresInSeconds <= 0) return;
  await redisClient.set(`${BLACKLIST_PREFIX}${token}`, "1", {
    EX: expiresInSeconds,
  });
};

export const isTokenBlacklisted = async (token: string): Promise<boolean> => {
  const result = await redisClient.get(`${BLACKLIST_PREFIX}${token}`);
  return result !== null;
};

export const blacklistCurrentToken = async (req: Request) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith("Bearer ")
    ? authHeader.split(" ")[1]
    : undefined;

  if (!token) return;

  try {
    const decoded = verifyAccessToken(token);
    const secondsRemaining = decoded.exp - Math.floor(Date.now() / 1000);
    await blacklistToken(token, secondsRemaining);
  } catch {
    return;
  }
};
