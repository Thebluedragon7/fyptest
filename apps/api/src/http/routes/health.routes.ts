import { Router } from "express";
import { pool } from "../../db/index.js";
import { env } from "../../config/env.js";
import { getRedis } from "../../infra/redis.js";

export const healthRouter = Router();

healthRouter.get("/live", (_req, res) => {
  res.json({ status: "ok" });
});

healthRouter.get("/", async (_req, res) => {
  const services: Record<string, "up" | "down" | "disabled"> = {
    mysql: "down",
    redis: "disabled",
  };

  try {
    await pool.query("SELECT 1");
    services.mysql = "up";
  } catch {
    services.mysql = "down";
  }

  const redis = getRedis();
  if (redis) {
    try {
      await redis.ping();
      services.redis = "up";
    } catch {
      services.redis = "down";
    }
  } else if (env.REDIS_URL) {
    services.redis = "down";
  }

  const healthy = services.mysql === "up" && services.redis !== "down";

  res.status(healthy ? 200 : 503).json({
    status: healthy ? "ok" : "degraded",
    services,
    uptime: process.uptime(),
  });
});
