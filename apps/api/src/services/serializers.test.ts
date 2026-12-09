import { describe, expect, it } from "vitest";
import { toPublicAdmin } from "./admin.service.js";
import { toPublicHuman } from "./human.service.js";

const createdAt = new Date("2026-01-01T00:00:00.000Z");

describe("public serializers", () => {
  it("strips the human password", () => {
    const result = toPublicHuman({
      id: "human-1",
      name: "Ada",
      age: 30,
      email: "ada@example.com",
      phone: "9800000000",
      verified: true,
      password: "hash",
      createdAt,
    });

    expect(result).not.toHaveProperty("password");
    expect(result.email).toBe("ada@example.com");
  });

  it("strips the admin password", () => {
    const result = toPublicAdmin({
      id: "admin-1",
      firstName: "Ada",
      lastName: "Admin",
      username: "ada",
      password: "hash",
      createdAt,
    });

    expect(result).not.toHaveProperty("password");
    expect(result.username).toBe("ada");
  });
});
