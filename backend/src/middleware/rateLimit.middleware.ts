import rateLimit from "express-rate-limit";
import { RedisStore } from "rate-limit-redis";
import type { Request, Response, NextFunction, RequestHandler } from "express";
import { redisClient } from "../config/redis.js";

interface LimiterConfig {
  windowMs: number;
  limit: number;
  prefix: string;
  message: string;
  skipSuccessfulRequests?: boolean;
}

const createLazyLimiter = (config: LimiterConfig): RequestHandler => {
  let limiter: RequestHandler | null = null;

  return (req: Request, res: Response, next: NextFunction) => {
    if (!limiter) {
      limiter = rateLimit({
        windowMs: config.windowMs,
        limit: config.limit,
        standardHeaders: true,
        legacyHeaders: false,
        skipSuccessfulRequests: config.skipSuccessfulRequests,
        message: { error: config.message },
        store: new RedisStore({
          sendCommand: (...args: string[]) => redisClient.sendCommand(args),
          prefix: config.prefix,
        }),
      });
    }
    return limiter(req, res, next);
  };
};

export const globalLimiter = createLazyLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  prefix: "rl:global:",
  message: "Too many requests, please try again later.",
});

export const authLimiter = createLazyLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  prefix: "rl:auth:",
  skipSuccessfulRequests: true,
  message: "Too many attempts, please try again later.",
});
