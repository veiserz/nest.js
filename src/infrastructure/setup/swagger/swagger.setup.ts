import type { INestApplication } from "@nestjs/common";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { config } from "../config/config.js";

export function setupSwagger(app: INestApplication): void {
  if (!config.swagger.enabled) {
    return;
  }

  const swaggerConfig = new DocumentBuilder()
    .setTitle(config.app.name)
    .setDescription(
      "Event-Driven Modular Monolith API (NestJS + TypeORM + Redis + RabbitMQ + Elasticsearch)",
    )
    .setVersion("1.0.0")
    .addBearerAuth(
      {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description: "Enter JWT Access Token",
      },
      "JWT-Auth",
    )
    .addGlobalParameters({
      name: "x-correlation-id",
      in: "header",
      required: false,
      schema: { type: "string" },
      description: "Optional request correlation ID for distributed tracing",
    })
    .addTag("Health", "Kubernetes Liveness & Readiness Probes")
    .addTag("Auth", "Authentication & Session Management")
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);

  SwaggerModule.setup(config.swagger.path, app, document, {
    swaggerOptions: {
      persistAuthorization: true,
      docExpansion: "list",
      filter: true,
      displayRequestDuration: true,
    },
    customSiteTitle: `${config.app.name} — Swagger API Docs`,
  });
}
