import { Router, type RequestHandler } from "express";
import { parse } from "../validate.js";
import {
  humanCreateSchema,
  loginSchema,
  refreshTokenSchema,
} from "../../schemas/index.js";
import { authService } from "../../services/auth.service.js";

export function createAuthRouter(loginLimiter: RequestHandler): Router {
  const router = Router();

  router.post("/login", loginLimiter, async (req, res) => {
    const input = parse(loginSchema, req.body);
    const result = await authService.login(input.email, input.password);
    res.json(result);
  });

  router.post("/register", async (req, res) => {
    const input = parse(humanCreateSchema, req.body);
    const human = await authService.register(input);
    res.status(201).json({ human });
  });

  router.post("/token", async (req, res) => {
    const input = parse(refreshTokenSchema, req.body);
    const result = await authService.refresh(input.token);
    res.json(result);
  });

  router.delete("/logout", async (req, res) => {
    const input = parse(refreshTokenSchema, req.body);
    await authService.logout(input.token);
    res.status(204).end();
  });

  return router;
}
