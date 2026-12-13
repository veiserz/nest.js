import { Global, Module } from "@nestjs/common";
import { TokenPort } from "../../../modules/auth/ports/token.port.js";
import { JwtSetupModule } from "../../setup/jwt/jwt.module.js";
import { JwtTokenAdapter } from "./jwt-token.adapter.js";

@Global()
@Module({
  imports: [JwtSetupModule],
  providers: [
    JwtTokenAdapter,
    {
      provide: TokenPort,
      useExisting: JwtTokenAdapter,
    },
  ],
  exports: [JwtTokenAdapter, TokenPort],
})
export class JwtAdaptersModule {}
