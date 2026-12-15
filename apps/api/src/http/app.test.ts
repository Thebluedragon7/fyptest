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

  it("serves the OpenAPI document", async () => {
    const response = await request(app).get("/api/openapi.json");

    expect(response.status).toBe(200);
    expect(response.body.openapi).toBe("3.0.3");
    expect(response.body.paths).toHaveProperty("/api/health/live");
    expect(response.body.paths).toHaveProperty("/api/admin/humans");
    expect(response.body.components.securitySchemes).toHaveProperty(
      "bearerAuth",
    );
    expect(response.body.components.schemas).toHaveProperty(
      "HumanCreateRequest",
    );
  });

  it("serves the Swagger UI and its bootstrap script", async () => {
    const page = await request(app).get("/api/docs/");

    expect(page.status).toBe(200);
    expect(page.headers["content-type"]).toContain("text/html");
    expect(page.text).toContain("FYP API reference");

    const init = await request(app).get("/api/docs/swagger-ui-init.js");
    expect(init.status).toBe(200);
  });
});
