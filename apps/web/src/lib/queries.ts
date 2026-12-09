import { queryOptions } from "@tanstack/react-query";
import { apiFetch, ApiError } from "./api";
import type { AdminUser, Car, Human, SessionResponse, Stats, TokenRecord } from "./types";

export const sessionQuery = queryOptions({
  queryKey: ["session"] as const,
  queryFn: async (): Promise<AdminUser | null> => {
    try {
      const data = await apiFetch<SessionResponse>("/api/admin/session");
      return data.user;
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        return null;
      }
      throw error;
    }
  },
  staleTime: 30_000,
  retry: false,
});

export const statsQuery = queryOptions({
  queryKey: ["admin", "stats"] as const,
  queryFn: () => apiFetch<Stats>("/api/admin/stats"),
});

export const humansQuery = queryOptions({
  queryKey: ["admin", "humans"] as const,
  queryFn: () => apiFetch<Human[]>("/api/admin/humans"),
});

export const humanQuery = (id: string) =>
  queryOptions({
    queryKey: ["admin", "humans", id] as const,
    queryFn: () => apiFetch<Human>(`/api/admin/humans/${id}`),
  });

export const carsQuery = queryOptions({
  queryKey: ["admin", "cars"] as const,
  queryFn: () => apiFetch<Car[]>("/api/admin/cars"),
});

export const carQuery = (id: string) =>
  queryOptions({
    queryKey: ["admin", "cars", id] as const,
    queryFn: () => apiFetch<Car>(`/api/admin/cars/${id}`),
  });

export const adminsQuery = queryOptions({
  queryKey: ["admin", "admins"] as const,
  queryFn: () => apiFetch<AdminUser[]>("/api/admin/admins"),
});

export const adminQuery = (id: string) =>
  queryOptions({
    queryKey: ["admin", "admins", id] as const,
    queryFn: () => apiFetch<AdminUser>(`/api/admin/admins/${id}`),
  });

export const tokensQuery = queryOptions({
  queryKey: ["admin", "tokens"] as const,
  queryFn: () => apiFetch<TokenRecord[]>("/api/admin/tokens"),
});
