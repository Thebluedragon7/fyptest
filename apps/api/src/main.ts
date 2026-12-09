import { createServer } from "./server.js";
import { env } from "./config/env.js";
import { pool } from "./db/index.js";
import { connectRedis, disconnectRedis, type RedisClient } from "./infra/redis.js";
import { logger } from "./infra/logger.js";

let redis: RedisClient | null = null;

try {
  redis = await connectRedis();
} catch (error) {
  if (env.isProduction) {
    throw error;
  }
  logger.warn(
    { error },
    "Redis is unavailable; continuing with in-memory development fallbacks",
  );
}

const app = createServer({ redis });

const server = app.listen(env.PORT, () => {
  logger.info(`API listening on http://localhost:${env.PORT}`);
});

let shuttingDown = false;

async function shutdown(signal: string): Promise<void> {
  if (shuttingDown) {
    return;
  }
  shuttingDown = true;

  logger.info({ signal }, "Shutting down");

  const forceExit = setTimeout(() => {
    logger.error("Graceful shutdown timed out");
    process.exit(1);
  }, 10_000);
  forceExit.unref();

  server.close(async () => {
    try {
      await pool.end();
      await disconnectRedis();
      logger.info("Shutdown complete");
      process.exit(0);
    } catch (error) {
      logger.error({ error }, "Shutdown failed");
      process.exit(1);
    }
  });
}

process.on("SIGINT", () => {
  void shutdown("SIGINT");
});
process.on("SIGTERM", () => {
  void shutdown("SIGTERM");
});
