import type { ErrorRequestHandler } from "express";
import multer from "multer";
import { HttpError } from "../../errors/http-error.js";
import { logger } from "../../infra/logger.js";

interface DatabaseError {
  code?: string;
}

function isDatabaseError(error: unknown): error is DatabaseError {
  return typeof error === "object" && error !== null && "code" in error;
}

export const errorHandler: ErrorRequestHandler = (error, _req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  if (error instanceof HttpError) {
    res.status(error.status).json({
      message: error.message,
      ...(error.details === undefined ? {} : { details: error.details }),
    });
    return;
  }

  if (error instanceof multer.MulterError) {
    res.status(400).json({ message: error.message });
    return;
  }

  if (isDatabaseError(error) && error.code === "ER_DUP_ENTRY") {
    res.status(409).json({
      message: "A record with those unique values already exists",
    });
    return;
  }

  if (error instanceof SyntaxError && "body" in error) {
    res.status(400).json({ message: "Invalid JSON body" });
    return;
  }

  logger.error({ error }, "Unhandled request error");
  res.status(500).json({ message: "Internal server error" });
};
