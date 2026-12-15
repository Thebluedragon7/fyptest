import path from "node:path";
import { existsSync } from "node:fs";
import express, { type Request, type Response } from "express";
import session from "express-session";
import passport from "passport";
import cors from "cors";
import helmet from "helmet";
import { pinoHttp } from "pino-http";
import { env } from "./config/env.js";
import { webDist, uploadsDir } from "./config/paths.js";
import { configurePassport } from "./auth/passport.js";
import { createSessionStore } from "./infra/session.js";
import type { RedisClient } from "./infra/redis.js";
import { logger } from "./infra/logger.js";
import { createAdminRouter } from "./http/routes/admin.routes.js";
import { createAuthRouter } from "./http/routes/auth.routes.js";
import { carRouter } from "./http/routes/car.routes.js";
import { healthRouter } from "./http/routes/health.routes.js";
import { humanRouter } from "./http/routes/human.routes.js";
import { errorHandler } from "./http/middleware/error-handler.js";
import { requireHuman } from "./http/middleware/require-human.js";
import { createLoginLimiter } from "./http/middleware/rate-limit.js";
import { mountApiDocs } from "./docs/swagger.js";

configurePassport();

export interface ServerDependencies {
  redis: RedisClient | null;
}

export function createServer({ redis }: ServerDependencies) {
  const app = express();

  app.set("trust proxy", 1);

  app.use(
    pinoHttp({
      logger,
      autoLogging: !env.isTest,
    }),
  );

  // Swagger UI bootstraps with an inline script, which Helmet's default
  // Content-Security-Policy would block. Mount the docs before Helmet.
  mountApiDocs(app);

  app.use(helmet());
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: false }));

  app.use(
    session({
      name: "fyp.sid",
      store: createSessionStore(redis),
      secret: env.SESSION_SECRET,
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        sameSite: "lax",
        secure: env.isProduction,
        maxAge: 7 * 24 * 60 * 60 * 1000,
      },
    }),
  );

  app.use(passport.initialize());
  app.use(passport.session());

  app.use("/uploads", express.static(uploadsDir));

  app.use("/api/health", healthRouter);
  app.use(
    "/auth",
    createAuthRouter(createLoginLimiter(redis, "human-login")),
  );
  app.use("/api/human", requireHuman, humanRouter);
  app.use("/api/car", requireHuman, carRouter);
  app.use(
    "/api/admin",
    createAdminRouter(createLoginLimiter(redis, "admin-login")),
  );

  const notFound = (_req: Request, res: Response) => {
    res.status(404).json({ message: "Not found" });
  };
  app.use("/api", notFound);
  app.use("/auth", notFound);

  if (existsSync(webDist)) {
    app.use(express.static(webDist, { index: false }));
    app.use((req, res, next) => {
      if (req.method !== "GET") {
        next();
        return;
      }

      res.sendFile(path.join(webDist, "index.html"));
    });
  }

  app.use(errorHandler);

  return app;
}
