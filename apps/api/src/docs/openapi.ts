import type { OpenAPIV3 } from "openapi-types";
import { z } from "zod";
import {
  adminCreateSchema,
  adminLoginSchema,
  adminUpdateSchema,
  humanCreateSchema,
  humanUpdateSchema,
  loginSchema,
  refreshTokenSchema,
} from "../schemas/index.js";
import { schemas, securitySchemes } from "./components.js";
import { paths } from "./paths.js";

/**
 * Zod 4 can emit OpenAPI-compatible JSON Schema directly, keeping documented
 * request bodies in sync with the schemas used by the route handlers.
 */
function inputSchema(schema: z.ZodType): OpenAPIV3.SchemaObject {
  return z.toJSONSchema(schema, {
    io: "input",
    target: "openapi-3.0",
    unrepresentable: "any",
  }) as OpenAPIV3.SchemaObject;
}

const requestSchemas: Record<string, OpenAPIV3.SchemaObject> = {
  LoginRequest: inputSchema(loginSchema),
  RefreshTokenRequest: inputSchema(refreshTokenSchema),
  HumanCreateRequest: inputSchema(humanCreateSchema),
  HumanUpdateRequest: inputSchema(humanUpdateSchema),
  AdminLoginRequest: inputSchema(adminLoginSchema),
  AdminCreateRequest: inputSchema(adminCreateSchema),
  AdminUpdateRequest: inputSchema(adminUpdateSchema),
};

const tags: OpenAPIV3.TagObject[] = [
  {
    name: "Health",
    description: "Liveness and dependency checks.",
  },
  {
    name: "Auth",
    description: "Human registration and JWT lifecycle.",
  },
  {
    name: "Human",
    description:
      "Self-scoped human profile, authenticated with a Bearer access token.",
  },
  {
    name: "Car",
    description:
      "Self-scoped car records, authenticated with a Bearer access token.",
  },
  {
    name: "Admin Auth",
    description:
      "Admin session login, logout, and first-admin registration. Uses the `fyp.sid` cookie.",
  },
  {
    name: "Admin Stats",
    description: "Dashboard counts.",
  },
  {
    name: "Admin Humans",
    description: "Human administration. Requires an admin session.",
  },
  {
    name: "Admin Cars",
    description: "Car administration. Requires an admin session.",
  },
  {
    name: "Admin Admins",
    description: "Admin account management. Requires an admin session.",
  },
  {
    name: "Admin Tokens",
    description: "Stored refresh-token management. Requires an admin session.",
  },
];

export const openApiDocument: OpenAPIV3.Document = {
  openapi: "3.0.3",
  info: {
    title: "FYP API",
    version: "2.0.0",
    description:
      "REST API for the FYP application.\n\n" +
      "Human endpoints require `Authorization: Bearer <accessToken>` from " +
      "`POST /auth/login`. Admin endpoints use the httpOnly `fyp.sid` session " +
      "cookie set by `POST /api/admin/login`. Health and auth endpoints are public.",
  },
  servers: [
    {
      url: "/",
      description: "Current host",
    },
  ],
  tags,
  paths,
  components: {
    schemas: {
      ...schemas,
      ...requestSchemas,
    },
    securitySchemes,
  },
};
