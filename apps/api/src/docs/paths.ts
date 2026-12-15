import type { OpenAPIV3 } from "openapi-types";
import { errorResponse, jsonResponse, ref } from "./components.js";

const bearerAuth: OpenAPIV3.SecurityRequirementObject[] = [{ bearerAuth: [] }];
const adminSession: OpenAPIV3.SecurityRequirementObject[] = [
  { adminSession: [] },
];

const validationFailed = errorResponse("Validation failed", "ValidationError");
const unauthorized = errorResponse("Missing or invalid authentication");
const forbidden = errorResponse("Authenticated but not allowed");
const notFound = errorResponse("Resource not found");
const conflict = errorResponse("A unique field is already taken");
const rateLimited = errorResponse(
  "Too many login attempts (5 per 15 minutes per IP)",
);
const serverError = errorResponse("Unexpected server error");
const carBadRequest = jsonResponse(
  "Invalid fields, a missing image, or an image whose type/size is not allowed",
  { oneOf: [ref("Error"), ref("ValidationError")] },
);

function jsonBody(name: string, description?: string): OpenAPIV3.RequestBodyObject {
  return {
    required: true,
    ...(description === undefined ? {} : { description }),
    content: {
      "application/json": { schema: ref(name) },
    },
  };
}

function multipartBody(
  name: string,
  description: string,
): OpenAPIV3.RequestBodyObject {
  return {
    required: true,
    description,
    content: {
      "multipart/form-data": { schema: ref(name) },
    },
  };
}

function idParam(description: string): OpenAPIV3.ParameterObject {
  return {
    name: "id",
    in: "path",
    required: true,
    description,
    schema: { type: "string" },
  };
}

export const paths: OpenAPIV3.PathsObject = {
  // Health
  "/api/health": {
    get: {
      tags: ["Health"],
      summary: "Readiness check",
      operationId: "getHealth",
      description:
        "Reports MySQL and Redis status and process uptime. Returns 503 when MySQL is down, or when Redis is configured but unreachable.",
      responses: {
        "200": jsonResponse("All dependencies are healthy", ref("Health")),
        "503": jsonResponse("A dependency is down", ref("Health")),
      },
    },
  },
  "/api/health/live": {
    get: {
      tags: ["Health"],
      summary: "Liveness check",
      operationId: "getHealthLive",
      description: "Returns 200 whenever the API process is running.",
      responses: {
        "200": jsonResponse("The API process is running", ref("HealthLive")),
      },
    },
  },

  // Human auth
  "/auth/register": {
    post: {
      tags: ["Auth"],
      summary: "Register a human",
      operationId: "registerHuman",
      description:
        "Creates a human account with an email/password login. The response includes an empty car list.",
      requestBody: jsonBody("HumanCreateRequest"),
      responses: {
        "201": jsonResponse("Human created", ref("HumanCreatedResponse")),
        "400": validationFailed,
        "409": conflict,
        "500": serverError,
      },
    },
  },
  "/auth/login": {
    post: {
      tags: ["Auth"],
      summary: "Log in a human",
      operationId: "loginHuman",
      description:
        "Verifies email and password and returns a short-lived access token plus a rotating refresh token. Refresh tokens are stored in MySQL.",
      requestBody: jsonBody("LoginRequest"),
      responses: {
        "200": jsonResponse("Authenticated", ref("LoginResponse")),
        "400": validationFailed,
        "401": errorResponse("Invalid email or password"),
        "429": rateLimited,
      },
    },
  },
  "/auth/token": {
    post: {
      tags: ["Auth"],
      summary: "Refresh an access token",
      operationId: "refreshAccessToken",
      description:
        "Exchanges a stored refresh token for a new access token. Invalid or unknown refresh tokens return 401.",
      requestBody: jsonBody("RefreshTokenRequest"),
      responses: {
        "200": jsonResponse("New access token", ref("RefreshResponse")),
        "400": validationFailed,
        "401": errorResponse("Invalid refresh token"),
      },
    },
  },
  "/auth/logout": {
    delete: {
      tags: ["Auth"],
      summary: "Log out a human",
      operationId: "logoutHuman",
      description:
        "Deletes the stored refresh token. The access token remains valid until it expires.",
      requestBody: jsonBody("RefreshTokenRequest"),
      responses: {
        "204": { description: "Refresh token deleted" },
        "400": validationFailed,
      },
    },
  },

  // Self-scoped humans
  "/api/human": {
    get: {
      tags: ["Human"],
      summary: "List the authenticated human",
      operationId: "listHuman",
      description:
        "Returns an array containing only the authenticated human, including their cars.",
      security: bearerAuth,
      responses: {
        "200": {
          description: "The authenticated human",
          content: {
            "application/json": {
              schema: {
                type: "array",
                items: ref("HumanWithCars"),
              },
            },
          },
        },
        "401": unauthorized,
        "403": forbidden,
      },
    },
    post: {
      tags: ["Human"],
      summary: "Create a human",
      operationId: "createHuman",
      description:
        "Creates a new human account. The request is authenticated, but the new record is not linked to the caller.",
      security: bearerAuth,
      requestBody: jsonBody("HumanCreateRequest"),
      responses: {
        "201": jsonResponse("Human created", ref("HumanWithCars")),
        "400": validationFailed,
        "401": unauthorized,
        "403": forbidden,
        "409": conflict,
        "500": serverError,
      },
    },
  },
  "/api/human/{id}": {
    get: {
      tags: ["Human"],
      summary: "Get a human",
      operationId: "getHuman",
      description:
        "Returns the human with the given id. The id must match the authenticated human.",
      security: bearerAuth,
      parameters: [idParam("Human id")],
      responses: {
        "200": jsonResponse("Human found", ref("HumanWithCars")),
        "401": unauthorized,
        "403": forbidden,
        "404": notFound,
      },
    },
    patch: {
      tags: ["Human"],
      summary: "Update a human",
      operationId: "updateHuman",
      description:
        "Partially updates the human with the given id. Only fields present in the body are changed.",
      security: bearerAuth,
      parameters: [idParam("Human id")],
      requestBody: jsonBody("HumanUpdateRequest"),
      responses: {
        "200": jsonResponse("Human updated", ref("HumanWithCars")),
        "400": validationFailed,
        "401": unauthorized,
        "403": forbidden,
        "404": notFound,
        "409": conflict,
        "500": serverError,
      },
    },
    delete: {
      tags: ["Human"],
      summary: "Delete a human",
      operationId: "deleteHuman",
      description:
        "Deletes the human with the given id and their stored refresh tokens.",
      security: bearerAuth,
      parameters: [idParam("Human id")],
      responses: {
        "204": { description: "Human deleted" },
        "401": unauthorized,
        "403": forbidden,
        "404": notFound,
      },
    },
  },

  // Self-scoped cars
  "/api/car": {
    get: {
      tags: ["Car"],
      summary: "List the authenticated human's cars",
      operationId: "listCars",
      security: bearerAuth,
      responses: {
        "200": {
          description: "Cars owned by the authenticated human",
          content: {
            "application/json": {
              schema: { type: "array", items: ref("CarWithHuman") },
            },
          },
        },
        "401": unauthorized,
        "403": forbidden,
      },
    },
    post: {
      tags: ["Car"],
      summary: "Create a car",
      operationId: "createCar",
      description:
        "Creates a car owned by the authenticated human. The `humanId` field is ignored; it is always set to the caller.",
      security: bearerAuth,
      requestBody: multipartBody(
        "CarCreateMultipart",
        "Multipart form with car fields and a required image file.",
      ),
      responses: {
        "201": jsonResponse("Car created", ref("CarWithHuman")),
        "400": carBadRequest,
        "401": unauthorized,
        "403": forbidden,
        "500": serverError,
      },
    },
  },
  "/api/car/{id}": {
    get: {
      tags: ["Car"],
      summary: "Get a car",
      operationId: "getCar",
      description:
        "Returns the car with the given id if it belongs to the authenticated human.",
      security: bearerAuth,
      parameters: [idParam("Car id")],
      responses: {
        "200": jsonResponse("Car found", ref("CarWithHuman")),
        "401": unauthorized,
        "403": forbidden,
        "404": notFound,
      },
    },
    patch: {
      tags: ["Car"],
      summary: "Update a car",
      operationId: "updateCar",
      description:
        "Partially updates the car. A new image replaces the stored file. The `humanId` field is ignored and stays set to the caller.",
      security: bearerAuth,
      parameters: [idParam("Car id")],
      requestBody: multipartBody(
        "CarUpdateMultipart",
        "Multipart form with the fields to change. The image is optional.",
      ),
      responses: {
        "200": jsonResponse("Car updated", ref("CarWithHuman")),
        "400": carBadRequest,
        "401": unauthorized,
        "403": forbidden,
        "404": notFound,
        "500": serverError,
      },
    },
    delete: {
      tags: ["Car"],
      summary: "Delete a car",
      operationId: "deleteCar",
      description:
        "Deletes the car and its uploaded image if the car belongs to the authenticated human.",
      security: bearerAuth,
      parameters: [idParam("Car id")],
      responses: {
        "204": { description: "Car deleted" },
        "401": unauthorized,
        "403": forbidden,
        "404": notFound,
      },
    },
  },

  // Admin auth
  "/api/admin/session": {
    get: {
      tags: ["Admin Auth"],
      summary: "Read the admin session",
      operationId: "getAdminSession",
      security: adminSession,
      responses: {
        "200": jsonResponse("Session user", ref("AdminSessionResponse")),
        "401": unauthorized,
      },
    },
  },
  "/api/admin/login": {
    post: {
      tags: ["Admin Auth"],
      summary: "Log in an admin",
      operationId: "loginAdmin",
      description:
        "Verifies username and password and creates a session stored in Redis. The `fyp.sid` cookie is httpOnly and SameSite=Lax.",
      requestBody: jsonBody("AdminLoginRequest"),
      responses: {
        "200": jsonResponse("Authenticated", ref("AdminSessionResponse")),
        "400": validationFailed,
        "401": errorResponse("Invalid username or password"),
        "429": rateLimited,
      },
    },
  },
  "/api/admin/logout": {
    post: {
      tags: ["Admin Auth"],
      summary: "Log out an admin",
      operationId: "logoutAdmin",
      description: "Destroys the admin session and clears the `fyp.sid` cookie.",
      security: adminSession,
      responses: {
        "204": { description: "Logged out" },
        "500": serverError,
      },
    },
  },
  "/api/admin/register": {
    post: {
      tags: ["Admin Auth"],
      summary: "Register the first admin",
      operationId: "registerFirstAdmin",
      description:
        "Creates an admin and starts a session. This endpoint is only available while no admin exists; afterwards it returns 403.",
      requestBody: jsonBody("AdminCreateRequest"),
      responses: {
        "201": jsonResponse("Admin created", ref("AdminSessionResponse")),
        "400": validationFailed,
        "403": errorResponse("Registration is closed because an admin exists"),
        "409": conflict,
        "500": serverError,
      },
    },
  },
  "/api/admin/stats": {
    get: {
      tags: ["Admin Stats"],
      summary: "Get dashboard counts",
      operationId: "getAdminStats",
      description:
        "Returns human, car, admin, and token counts. The result is cached for 30 seconds and invalidated by mutations.",
      security: adminSession,
      responses: {
        "200": jsonResponse("Dashboard counts", ref("Stats")),
        "401": unauthorized,
      },
    },
  },

  // Admin humans
  "/api/admin/humans": {
    get: {
      tags: ["Admin Humans"],
      summary: "List humans",
      operationId: "listAdminHumans",
      security: adminSession,
      responses: {
        "200": {
          description: "All humans with their cars",
          content: {
            "application/json": {
              schema: { type: "array", items: ref("HumanWithCars") },
            },
          },
        },
        "401": unauthorized,
      },
    },
    post: {
      tags: ["Admin Humans"],
      summary: "Create a human",
      operationId: "createAdminHuman",
      security: adminSession,
      requestBody: jsonBody("HumanCreateRequest"),
      responses: {
        "201": jsonResponse("Human created", ref("HumanWithCars")),
        "400": validationFailed,
        "401": unauthorized,
        "409": conflict,
        "500": serverError,
      },
    },
  },
  "/api/admin/humans/{id}": {
    get: {
      tags: ["Admin Humans"],
      summary: "Get a human",
      operationId: "getAdminHuman",
      security: adminSession,
      parameters: [idParam("Human id")],
      responses: {
        "200": jsonResponse("Human found", ref("HumanWithCars")),
        "401": unauthorized,
        "404": notFound,
      },
    },
    patch: {
      tags: ["Admin Humans"],
      summary: "Update a human",
      operationId: "updateAdminHuman",
      security: adminSession,
      parameters: [idParam("Human id")],
      requestBody: jsonBody("HumanUpdateRequest"),
      responses: {
        "200": jsonResponse("Human updated", ref("HumanWithCars")),
        "400": validationFailed,
        "401": unauthorized,
        "404": notFound,
        "409": conflict,
        "500": serverError,
      },
    },
    delete: {
      tags: ["Admin Humans"],
      summary: "Delete a human",
      operationId: "deleteAdminHuman",
      description: "Deletes the human and their stored refresh tokens.",
      security: adminSession,
      parameters: [idParam("Human id")],
      responses: {
        "204": { description: "Human deleted" },
        "401": unauthorized,
        "404": notFound,
      },
    },
  },

  // Admin cars
  "/api/admin/cars": {
    get: {
      tags: ["Admin Cars"],
      summary: "List cars",
      operationId: "listAdminCars",
      security: adminSession,
      responses: {
        "200": {
          description: "All cars with their owners",
          content: {
            "application/json": {
              schema: { type: "array", items: ref("CarWithHuman") },
            },
          },
        },
        "401": unauthorized,
      },
    },
    post: {
      tags: ["Admin Cars"],
      summary: "Create a car",
      operationId: "createAdminCar",
      description:
        "Creates a car for any human. An image file is required; `humanId` is optional and may be omitted for an unowned car.",
      security: adminSession,
      requestBody: multipartBody(
        "CarCreateMultipart",
        "Multipart form with car fields and a required image file.",
      ),
      responses: {
        "201": jsonResponse("Car created", ref("CarWithHuman")),
        "400": carBadRequest,
        "401": unauthorized,
        "500": serverError,
      },
    },
  },
  "/api/admin/cars/{id}": {
    get: {
      tags: ["Admin Cars"],
      summary: "Get a car",
      operationId: "getAdminCar",
      security: adminSession,
      parameters: [idParam("Car id")],
      responses: {
        "200": jsonResponse("Car found", ref("CarWithHuman")),
        "401": unauthorized,
        "404": notFound,
      },
    },
    patch: {
      tags: ["Admin Cars"],
      summary: "Update a car",
      operationId: "updateAdminCar",
      description:
        "Partially updates the car. A new image replaces the stored file. Send an empty `humanId` to clear the owner.",
      security: adminSession,
      parameters: [idParam("Car id")],
      requestBody: multipartBody(
        "CarUpdateMultipart",
        "Multipart form with the fields to change. The image is optional.",
      ),
      responses: {
        "200": jsonResponse("Car updated", ref("CarWithHuman")),
        "400": carBadRequest,
        "401": unauthorized,
        "404": notFound,
        "500": serverError,
      },
    },
    delete: {
      tags: ["Admin Cars"],
      summary: "Delete a car",
      operationId: "deleteAdminCar",
      description: "Deletes the car and its uploaded image.",
      security: adminSession,
      parameters: [idParam("Car id")],
      responses: {
        "204": { description: "Car deleted" },
        "401": unauthorized,
        "404": notFound,
      },
    },
  },

  // Admin admins
  "/api/admin/admins": {
    get: {
      tags: ["Admin Admins"],
      summary: "List admins",
      operationId: "listAdmins",
      security: adminSession,
      responses: {
        "200": {
          description: "All admins",
          content: {
            "application/json": {
              schema: { type: "array", items: ref("Admin") },
            },
          },
        },
        "401": unauthorized,
      },
    },
    post: {
      tags: ["Admin Admins"],
      summary: "Create an admin",
      operationId: "createAdmin",
      security: adminSession,
      requestBody: jsonBody("AdminCreateRequest"),
      responses: {
        "201": jsonResponse("Admin created", ref("Admin")),
        "400": validationFailed,
        "401": unauthorized,
        "409": conflict,
        "500": serverError,
      },
    },
  },
  "/api/admin/admins/{id}": {
    get: {
      tags: ["Admin Admins"],
      summary: "Get an admin",
      operationId: "getAdmin",
      security: adminSession,
      parameters: [idParam("Admin id")],
      responses: {
        "200": jsonResponse("Admin found", ref("Admin")),
        "401": unauthorized,
        "404": notFound,
      },
    },
    patch: {
      tags: ["Admin Admins"],
      summary: "Update an admin",
      operationId: "updateAdmin",
      security: adminSession,
      parameters: [idParam("Admin id")],
      requestBody: jsonBody("AdminUpdateRequest"),
      responses: {
        "200": jsonResponse("Admin updated", ref("Admin")),
        "400": validationFailed,
        "401": unauthorized,
        "404": notFound,
        "409": conflict,
        "500": serverError,
      },
    },
    delete: {
      tags: ["Admin Admins"],
      summary: "Delete an admin",
      operationId: "deleteAdmin",
      description: "Deleting the last remaining admin returns 400.",
      security: adminSession,
      parameters: [idParam("Admin id")],
      responses: {
        "204": { description: "Admin deleted" },
        "400": errorResponse("Cannot delete the last admin"),
        "401": unauthorized,
        "404": notFound,
      },
    },
  },

  // Admin tokens
  "/api/admin/tokens": {
    get: {
      tags: ["Admin Tokens"],
      summary: "List refresh tokens",
      operationId: "listTokens",
      description:
        "Lists stored refresh-token records with their human. The token value itself is never returned.",
      security: adminSession,
      responses: {
        "200": {
          description: "Stored tokens",
          content: {
            "application/json": {
              schema: { type: "array", items: ref("TokenWithHuman") },
            },
          },
        },
        "401": unauthorized,
      },
    },
  },
  "/api/admin/tokens/{id}": {
    delete: {
      tags: ["Admin Tokens"],
      summary: "Delete a refresh token",
      operationId: "deleteToken",
      description:
        "Deletes a stored refresh token, which prevents it from being exchanged for a new access token.",
      security: adminSession,
      parameters: [idParam("Token id")],
      responses: {
        "204": { description: "Token deleted" },
        "401": unauthorized,
        "404": notFound,
      },
    },
  },
};
