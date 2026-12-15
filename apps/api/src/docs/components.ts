import type { OpenAPIV3 } from "openapi-types";

type Schema = OpenAPIV3.SchemaObject;
type Reference = OpenAPIV3.ReferenceObject;

export function ref(name: string): Reference {
  return { $ref: `#/components/schemas/${name}` };
}

/** OpenAPI 3.0 represents a nullable reference through `allOf`. */
function nullable(name: string): Schema {
  return { allOf: [ref(name)], nullable: true };
}

export function jsonResponse(
  description: string,
  schema: Schema | Reference,
): OpenAPIV3.ResponseObject {
  return {
    description,
    content: {
      "application/json": { schema },
    },
  };
}

export function errorResponse(
  description: string,
  schema: "Error" | "ValidationError" = "Error",
): OpenAPIV3.ResponseObject {
  return jsonResponse(description, ref(schema));
}

export const schemas: Record<string, Schema> = {
  Error: {
    type: "object",
    required: ["message"],
    properties: {
      message: {
        type: "string",
        example: "Human not found",
      },
    },
  },
  ValidationError: {
    type: "object",
    required: ["message", "details"],
    properties: {
      message: {
        type: "string",
        example: "Validation failed",
      },
      details: {
        type: "object",
        description: "Flattened Zod validation errors.",
        properties: {
          formErrors: {
            type: "array",
            items: { type: "string" },
          },
          fieldErrors: {
            type: "object",
            additionalProperties: {
              type: "array",
              items: { type: "string" },
            },
          },
        },
      },
    },
  },
  Human: {
    type: "object",
    required: [
      "id",
      "name",
      "age",
      "email",
      "phone",
      "verified",
      "createdAt",
    ],
    properties: {
      id: {
        type: "string",
        format: "uuid",
        example: "0f8fad5b-d9cb-469f-a165-70867728950e",
      },
      name: { type: "string", example: "Ada Lovelace" },
      age: { type: "integer", minimum: 0, maximum: 150, example: 36 },
      email: {
        type: "string",
        format: "email",
        example: "ada@example.com",
      },
      phone: { type: "string", example: "9800000000" },
      verified: { type: "boolean", example: true },
      createdAt: {
        type: "string",
        format: "date-time",
        example: "2026-01-01T00:00:00.000Z",
      },
    },
  },
  HumanWithCars: {
    allOf: [
      ref("Human"),
      {
        type: "object",
        required: ["cars"],
        properties: {
          cars: {
            type: "array",
            items: ref("Car"),
          },
        },
      },
    ],
  },
  HumanCreatedResponse: {
    type: "object",
    required: ["human"],
    properties: {
      human: ref("HumanWithCars"),
    },
  },
  Car: {
    type: "object",
    required: ["id", "name", "model", "image", "humanId", "createdAt"],
    properties: {
      id: {
        type: "string",
        format: "uuid",
        example: "7c9e6679-7425-40de-944b-e07fc1f90ae7",
      },
      name: { type: "string", example: "Toyota Corolla" },
      model: { type: "string", example: "2024 LE" },
      image: {
        type: "string",
        example: "/uploads/1730000000000-2f1b0c4d-8e5a-4d1f-9a3b-1c2d3e4f5a6b.jpg",
      },
      humanId: {
        type: "string",
        format: "uuid",
        nullable: true,
        example: "0f8fad5b-d9cb-469f-a165-70867728950e",
      },
      createdAt: {
        type: "string",
        format: "date-time",
        example: "2026-01-01T00:00:00.000Z",
      },
    },
  },
  CarWithHuman: {
    allOf: [
      ref("Car"),
      {
        type: "object",
        required: ["human"],
        properties: {
          human: nullable("Human"),
        },
      },
    ],
  },
  CarCreateMultipart: {
    type: "object",
    required: ["name", "model", "image"],
    properties: {
      name: { type: "string", minLength: 1, maxLength: 191 },
      model: { type: "string", minLength: 1, maxLength: 191 },
      humanId: {
        type: "string",
        minLength: 1,
        maxLength: 191,
        description:
          "Owner id. Ignored on the self-scoped `/api/car` endpoints, where it is always the authenticated human.",
      },
      image: {
        type: "string",
        format: "binary",
        description: "JPEG, PNG, or WebP image up to 10 MB.",
      },
    },
  },
  CarUpdateMultipart: {
    type: "object",
    properties: {
      name: { type: "string", minLength: 1, maxLength: 191 },
      model: { type: "string", minLength: 1, maxLength: 191 },
      humanId: {
        type: "string",
        nullable: true,
        maxLength: 191,
        description:
          "Owner id. Send an empty value to clear the owner. Ignored on the self-scoped `/api/car` endpoints.",
      },
      image: {
        type: "string",
        format: "binary",
        description: "Replacement JPEG, PNG, or WebP image up to 10 MB.",
      },
    },
  },
  Admin: {
    type: "object",
    required: ["id", "firstName", "lastName", "username", "createdAt"],
    properties: {
      id: {
        type: "string",
        format: "uuid",
        example: "2a64e6c3-9d3c-4e0f-9f1d-2b3c4d5e6f70",
      },
      firstName: { type: "string", example: "Ada" },
      lastName: { type: "string", example: "Lovelace" },
      username: { type: "string", example: "ada" },
      createdAt: {
        type: "string",
        format: "date-time",
        example: "2026-01-01T00:00:00.000Z",
      },
    },
  },
  Token: {
    type: "object",
    required: ["id", "humanId", "createdAt"],
    properties: {
      id: {
        type: "string",
        format: "uuid",
        example: "5b7a1b34-3f2e-4a8c-9d1e-6f7a8b9c0d1e",
      },
      humanId: {
        type: "string",
        format: "uuid",
        example: "0f8fad5b-d9cb-469f-a165-70867728950e",
      },
      createdAt: {
        type: "string",
        format: "date-time",
        example: "2026-01-01T00:00:00.000Z",
      },
    },
  },
  TokenWithHuman: {
    allOf: [
      ref("Token"),
      {
        type: "object",
        required: ["human"],
        properties: {
          human: nullable("Human"),
        },
      },
    ],
  },
  Stats: {
    type: "object",
    required: ["humans", "cars", "admins", "tokens"],
    properties: {
      humans: { type: "integer", example: 12 },
      cars: { type: "integer", example: 3 },
      admins: { type: "integer", example: 1 },
      tokens: { type: "integer", example: 8 },
    },
  },
  HealthLive: {
    type: "object",
    required: ["status"],
    properties: {
      status: { type: "string", enum: ["ok"], example: "ok" },
    },
  },
  Health: {
    type: "object",
    required: ["status", "services", "uptime"],
    properties: {
      status: {
        type: "string",
        enum: ["ok", "degraded"],
        example: "ok",
      },
      services: {
        type: "object",
        required: ["mysql", "redis"],
        properties: {
          mysql: { type: "string", enum: ["up", "down"], example: "up" },
          redis: {
            type: "string",
            enum: ["up", "down", "disabled"],
            example: "up",
          },
        },
      },
      uptime: { type: "number", example: 1234.56 },
    },
  },
  AuthTokens: {
    type: "object",
    required: ["accessToken", "refreshToken"],
    properties: {
      accessToken: {
        type: "string",
        description: "JWT access token valid for 30 minutes.",
      },
      refreshToken: {
        type: "string",
        description: "JWT refresh token valid for 7 days.",
      },
    },
  },
  LoginResponse: {
    allOf: [
      ref("AuthTokens"),
      {
        type: "object",
        required: ["human"],
        properties: {
          human: ref("Human"),
        },
      },
    ],
  },
  RefreshResponse: {
    type: "object",
    required: ["accessToken"],
    properties: {
      accessToken: { type: "string", description: "JWT valid for 30 minutes." },
    },
  },
  AdminSessionResponse: {
    type: "object",
    required: ["user"],
    properties: {
      user: ref("Admin"),
    },
  },
};

export const securitySchemes: Record<
  string,
  OpenAPIV3.SecuritySchemeObject
> = {
  bearerAuth: {
    type: "http",
    scheme: "bearer",
    bearerFormat: "JWT",
    description:
      "Human access token returned by `POST /auth/login` or `POST /auth/token`.",
  },
  adminSession: {
    type: "apiKey",
    in: "cookie",
    name: "fyp.sid",
    description:
      "Admin session cookie set by `POST /api/admin/login` or `POST /api/admin/register`.",
  },
};
