import { MiddlewareConsumer, Module, NestModule } from "@nestjs/common";
import { JwtAdaptersModule } from "./infrastructure/adapters/jwt/jwt-adapters.module.js";
import { ConfigSetupModule } from "./infrastructure/setup/config/config.module.js";
import { AuthModule } from "./modules/auth/auth.module.js";
import { HealthModule } from "./utils/health/health.module.js";
import { AppLoggerService } from "./utils/logging/app-logger.service.js";
import { CorrelationMiddleware } from "./utils/middlewares/correlation.middleware.js";
import { RequestLoggerMiddleware } from "./utils/middlewares/request-logger.middleware.js";

@Module({
  imports: [ConfigSetupModule, JwtAdaptersModule, HealthModule, AuthModule],
  providers: [AppLoggerService],
  exports: [AppLoggerService],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer
      .apply(CorrelationMiddleware, RequestLoggerMiddleware)
      .forRoutes("*");
  }
}
