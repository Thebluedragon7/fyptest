import { rateLimit } from "express-rate-limit";
import RedisStore from "rate-limit-redis";
import type { RequestHandler } from "express";
import type { RedisClient } from "../../infra/redis.js";

export function createLoginLimiter(
  redis: RedisClient | null,
  scope: string,
): RequestHandler {
  const store = redis
    ? new RedisStore({
        prefix: `fyp:rl:${scope}:`,
        sendCommand: (...args: string[]) => redis.sendCommand(args),
      })
    : undefined;

  return rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    passOnStoreError: true,
    skipSuccessfulRequests: true,
    handler: (_req, res) => {
      res.status(429).json({
        message: "Too many login attempts. Please try again later.",
      });
    },
    ...(store ? { store } : {}),
  });
}
