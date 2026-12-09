import { unlink } from "node:fs/promises";
import path from "node:path";
import { uploadsDir } from "../config/paths.js";
import { logger } from "./logger.js";

export async function deleteUploadedFile(
  imagePath: string | null | undefined,
): Promise<void> {
  if (!imagePath?.startsWith("/uploads/")) {
    return;
  }

  const filename = path.basename(imagePath);

  try {
    await unlink(path.join(uploadsDir, filename));
  } catch (error) {
    logger.warn({ error, imagePath }, "Could not delete uploaded file");
  }
}
