import path from "node:path";
import { apiRoot } from "./env.js";

export const uploadsDir = path.join(apiRoot, "uploads");
export const webDist = path.resolve(apiRoot, "../web/dist");
