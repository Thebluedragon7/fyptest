import session from "express-session";
import { RedisStore } from "connect-redis";
import { env } from "../config/env.js";
import { logger } from "./logger.js";
import type { RedisClient } from "./redis.js";

export function createSessionStore(redis: RedisClient | null): session.Store {
  if (redis) {
    return new RedisStore({
      client: redis,
      prefix: "fyp:sess:",
    });
  }

  if (env.isProduction) {
    throw new Error("Redis is required for sessions in production");
  }

  logger.warn("Using in-memory session store; sessions will not survive restarts");
  return new session.MemoryStore();
}
