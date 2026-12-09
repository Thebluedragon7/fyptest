import jwt, { type JwtPayload } from "jsonwebtoken";
import { env } from "../config/env.js";

export interface JwtUser {
  id: string;
}

export function generateAccessToken(user: JwtUser): string {
  return jwt.sign(user, env.ACCESS_TOKEN_SECRET, { expiresIn: "30m" });
}

export function generateRefreshToken(user: JwtUser): string {
  return jwt.sign(user, env.REFRESH_TOKEN_SECRET, { expiresIn: "7d" });
}

export function verifyAccessToken(token: string): string | JwtPayload {
  return jwt.verify(token, env.ACCESS_TOKEN_SECRET);
}

export function verifyRefreshToken(token: string): string | JwtPayload {
  return jwt.verify(token, env.REFRESH_TOKEN_SECRET);
}

export function readJwtUserId(payload: string | JwtPayload): string | null {
  if (typeof payload === "string") {
    return null;
  }
  return typeof payload.id === "string" ? payload.id : null;
}
