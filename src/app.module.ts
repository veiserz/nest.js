import { Module } from "@nestjs/common";
import { JwtAdaptersModule } from "./infrastructure/adapters/jwt/jwt-adapters.module.js";
import { ConfigSetupModule } from "./infrastructure/setup/config/config.module.js";
import { AuthModule } from "./modules/auth/auth.module.js";
import { HealthModule } from "./utils/health/health.module.js";

@Module({
  imports: [ConfigSetupModule, JwtAdaptersModule, HealthModule, AuthModule],
})
export class AppModule {}
