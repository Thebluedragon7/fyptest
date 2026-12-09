import request from "supertest";
import { describe, expect, it } from "vitest";
import { createServer } from "../server.js";

const app = createServer({ redis: null });

describe("API smoke tests", () => {
  it("returns a liveness response", async () => {
    const response = await request(app).get("/api/health/live");
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: "ok" });
  });

  it("rejects unauthenticated admin session requests", async () => {
    const response = await request(app).get("/api/admin/session");
    expect(response.status).toBe(401);
    expect(response.body).toEqual({ message: "Unauthorized" });
  });

  it("rejects unauthenticated human API requests", async () => {
    const response = await request(app).get("/api/human");
    expect(response.status).toBe(401);
  });

  it("validates login payloads", async () => {
    const response = await request(app)
      .post("/api/admin/login")
      .send({ username: "" });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe("Validation failed");
  });
});
