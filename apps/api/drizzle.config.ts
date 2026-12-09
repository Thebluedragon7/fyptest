import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { defineConfig } from "drizzle-kit";

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, "../..");

dotenv.config({
  path: [
    path.join(here, ".env.local"),
    path.join(here, ".env"),
    path.join(repoRoot, ".env"),
  ],
  quiet: true,
});

export default defineConfig({
  dialect: "mysql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dbCredentials: {
    url:
      process.env.DATABASE_URL ??
      "mysql://fyp:fyp@localhost:3306/fyp_test?allowPublicKeyRetrieval=true",
  },
  verbose: true,
  strict: true,
});
