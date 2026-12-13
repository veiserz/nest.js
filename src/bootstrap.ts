import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import type { Request, Response } from "express";
import { AppModule } from "./app.module.js";
import { config } from "./infrastructure/setup/config/config.js";
import { setupSwagger } from "./infrastructure/setup/swagger/swagger.setup.js";
import { GlobalExceptionFilter } from "./utils/error-handling/global-exception.filter.js";
import { LoggingInterceptor } from "./utils/interceptors/logging.interceptor.js";
import { ResponseTransformInterceptor } from "./utils/interceptors/response-transform.interceptor.js";
import { TimeoutInterceptor } from "./utils/interceptors/timeout.interceptor.js";
import { AppLoggerService } from "./utils/logging/app-logger.service.js";

async function bootstrap(): Promise<void> {
  const logger = new AppLoggerService();
  const app = await NestFactory.create(AppModule, {
    abortOnError: false,
    logger,
  });

  app.enableShutdownHooks();
  app.enableCors();

  app.useGlobalFilters(new GlobalExceptionFilter(logger));
  app.useGlobalInterceptors(
    new LoggingInterceptor(logger),
    new TimeoutInterceptor(15_000),
    new ResponseTransformInterceptor(),
  );

  setupSwagger(app);

  if (config.swagger.enabled) {
    const expressApp = app.getHttpAdapter().getInstance();
    expressApp.get("/", (_req: Request, res: Response) => {
      res.redirect(`/${config.swagger.path}`);
    });
  }

  try {
    await app.listen(config.app.port, config.app.host);
    logger.log(
      `Server listening on http://${config.app.host}:${config.app.port}`,
      "Bootstrap",
    );
    if (config.swagger.enabled) {
      logger.log(
        `Swagger UI available at http://${config.app.host}:${config.app.port}/${config.swagger.path}`,
        "Bootstrap",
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
