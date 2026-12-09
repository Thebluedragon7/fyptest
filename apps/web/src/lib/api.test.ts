import { afterEach, describe, expect, it, vi } from "vitest";
import { apiFetch, ApiError } from "./api";

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("apiFetch", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns undefined for 204 responses", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 204 })));

    await expect(apiFetch("/api/example", { method: "DELETE" })).resolves.toBe(undefined);
  });

  it("throws ApiError with the server message", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({ message: "Nope" }, 409)));

    await expect(apiFetch("/api/example")).rejects.toMatchObject({
      status: 409,
      message: "Nope",
    });
    await expect(apiFetch("/api/example")).rejects.toBeInstanceOf(ApiError);
  });

  it("does not set JSON content type for FormData", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({ ok: true }));
    vi.stubGlobal("fetch", fetchMock);

    const body = new FormData();
    body.set("name", "Example");

    await apiFetch("/api/example", { method: "POST", body });

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    const headers = new Headers(init.headers);
    expect(headers.has("Content-Type")).toBe(false);
    expect(init.credentials).toBe("include");
  });
});
