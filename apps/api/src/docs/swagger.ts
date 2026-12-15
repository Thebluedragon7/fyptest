import type { Express } from "express";
import helmet from "helmet";
import swaggerUi from "swagger-ui-express";
import { openApiDocument } from "./openapi.js";

/**
 * Mounts the OpenAPI document and the Swagger UI.
 *
 * Call this before the app-wide Helmet middleware: the global
 * Content-Security-Policy would block Swagger UI's inline bootstrap script.
 * This mount applies Helmet with only the CSP disabled.
 */
export function mountApiDocs(app: Express): void {
  const uiHeaders = helmet({ contentSecurityPolicy: false });

  app.get("/api/openapi.json", (_req, res) => {
    res.json(openApiDocument);
  });

  app.use(
    "/api/docs",
    uiHeaders,
    swaggerUi.serve,
    swaggerUi.setup(openApiDocument, {
      customSiteTitle: "FYP API reference",
      swaggerOptions: {
        persistAuthorization: true,
        displayRequestDuration: true,
        tryItOutEnabled: true,
        tagsSorter: "alpha",
        operationsSorter: "alpha",
      },
    }),
  );
}
