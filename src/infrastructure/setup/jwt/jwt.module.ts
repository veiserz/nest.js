import { Global, Module } from "@nestjs/common";
import { getJwtConfig } from "./jwt.config.js";

export const JWT_CONFIG = Symbol("JWT_CONFIG");

@Global()
@Module({
  providers: [
    {
      provide: JWT_CONFIG,
      useFactory: () => getJwtConfig(),
    },
  ],
  exports: [JWT_CONFIG],
})
export class JwtSetupModule {}
