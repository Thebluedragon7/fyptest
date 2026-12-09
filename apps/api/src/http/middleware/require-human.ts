import type { RequestHandler } from "express";
import { readJwtUserId, verifyAccessToken } from "../../auth/jwt.js";

export const requireHuman: RequestHandler = (req, res, next) => {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7) : undefined;

  if (!token) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }

  try {
    const payload = verifyAccessToken(token);
    const userId = readJwtUserId(payload);

    if (!userId) {
      res.status(403).json({ message: "Forbidden" });
      return;
    }

    req.human = { id: userId };
    next();
  } catch {
    res.status(403).json({ message: "Forbidden" });
  }
};
