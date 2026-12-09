import { createClient } from "redis";
import { env } from "../config/env.js";
import { logger } from "./logger.js";

export type RedisClient = ReturnType<typeof createClient>;

let client: RedisClient | null = null;

export async function connectRedis(): Promise<RedisClient | null> {
  if (!env.REDIS_URL) {
    if (env.isProduction) {
      throw new Error("REDIS_URL is required in production");
    }
    logger.warn("REDIS_URL is not set; Redis-backed features are disabled");
    return null;
  }

  client = createClient({ url: env.REDIS_URL });
  client.on("error", (error) => {
    logger.error({ error }, "Redis client error");
  });

  await client.connect();
  logger.info("Redis connected");
  return client;
}

export function getRedis(): RedisClient | null {
  return client;
}

export async function disconnectRedis(): Promise<void> {
  if (client?.isOpen) {
    await client.quit();
  }
  client = null;
}
