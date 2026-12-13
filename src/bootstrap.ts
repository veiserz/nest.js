import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import type { Request, Response } from "express";
import { AppModule } from "./app.module.js";
import { config } from "./infrastructure/setup/config/config.js";
import { setupSwagger } from "./infrastructure/setup/swagger/swagger.setup.js";

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, {
    abortOnError: false,
  });

  app.enableShutdownHooks();
  app.enableCors();

  setupSwagger(app);

  if (config.swagger.enabled) {
    const expressApp = app.getHttpAdapter().getInstance();
    expressApp.get("/", (_req: Request, res: Response) => {
      res.redirect(`/${config.swagger.path}`);
    });
  }

  try {
    await app.listen(config.app.port, config.app.host);
    console.log(
      `Server listening on http://${config.app.host}:${config.app.port}`,
    );
    if (config.swagger.enabled) {
      console.log(
        `Swagger UI available at http://${config.app.host}:${config.app.port}/${config.swagger.path}`,
      );
    }
  } catch (error) {
    await app.close();
    throw error;
  }
}

void bootstrap().catch((error: unknown) => {
  console.error(
    "Startup:",
    error instanceof Error ? error.message : "Application failed to start",
  );
  process.exitCode = 1;
});
