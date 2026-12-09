import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const here = path.dirname(fileURLToPath(import.meta.url));
export const apiRoot = path.resolve(here, "../..");
export const repoRoot = path.resolve(apiRoot, "../..");

dotenv.config({
  path: [
    path.join(apiRoot, ".env.local"),
    path.join(apiRoot, ".env"),
    path.join(repoRoot, ".env"),
  ],
  quiet: true,
});

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

const nodeEnv = process.env.NODE_ENV ?? "development";

export const env = {
  NODE_ENV: nodeEnv,
  isProduction: nodeEnv === "production",
  isTest: nodeEnv === "test",
  PORT: Number(process.env.PORT ?? 3000),
  LOG_LEVEL: process.env.LOG_LEVEL ?? "info",
  DATABASE_URL: required("DATABASE_URL"),
  REDIS_URL: process.env.REDIS_URL,
  ACCESS_TOKEN_SECRET: required("ACCESS_TOKEN_SECRET"),
  REFRESH_TOKEN_SECRET: required("REFRESH_TOKEN_SECRET"),
  SESSION_SECRET: required("SESSION_SECRET"),
  WEB_DIST: process.env.WEB_DIST,
} as const;
