import { apiFetch } from "./api";
import type { AdminCreateInput, SessionResponse } from "./types";

export function loginAdmin(username: string, password: string) {
  return apiFetch<SessionResponse>("/api/admin/login", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
}

export function registerAdmin(input: AdminCreateInput) {
  return apiFetch<SessionResponse>("/api/admin/register", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function logoutAdmin() {
  return apiFetch<void>("/api/admin/logout", {
    method: "POST",
  });
}
