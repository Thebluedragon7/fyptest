import { logger } from "./logger.js";
import { getRedis } from "./redis.js";

const CACHE_PREFIX = "fyp:cache:";

export async function cacheGet<T>(key: string): Promise<T | null> {
  const redis = getRedis();
  if (!redis) {
    return null;
  }

  try {
    const value = await redis.get(`${CACHE_PREFIX}${key}`);
    return value === null ? null : (JSON.parse(value) as T);
  } catch (error) {
    logger.warn({ error, key }, "Cache read failed");
    return null;
  }
}

export async function cacheSet(
  key: string,
  value: unknown,
  ttlSeconds: number,
): Promise<void> {
  const redis = getRedis();
  if (!redis) {
    return;
  }

  try {
    await redis.set(`${CACHE_PREFIX}${key}`, JSON.stringify(value), {
      EX: ttlSeconds,
    });
  } catch (error) {
    logger.warn({ error, key }, "Cache write failed");
  }
}

export async function cached<T>(
  key: string,
  ttlSeconds: number,
  load: () => Promise<T>,
): Promise<T> {
  const hit = await cacheGet<T>(key);
  if (hit !== null) {
    return hit;
  }

  const value = await load();
  await cacheSet(key, value, ttlSeconds);
  return value;
}

export async function invalidateCache(...keys: string[]): Promise<void> {
  const redis = getRedis();
  if (!redis || keys.length === 0) {
    return;
  }

  try {
    await redis.del(keys.map((key) => `${CACHE_PREFIX}${key}`));
  } catch (error) {
    logger.warn({ error, keys }, "Cache invalidation failed");
  }
}

export const CACHE_KEYS = {
  stats: "stats:v1",
} as const;
