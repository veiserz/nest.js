import { Global, Module } from "@nestjs/common";
import { config, type AppConfig } from "./config.js";

export const APP_CONFIG = Symbol("APP_CONFIG");

export abstract class AppConfigPort {
  abstract readonly value: AppConfig;
}

@Global()
@Module({
  providers: [
    {
      provide: APP_CONFIG,
      useValue: config,
    },
    {
      provide: AppConfigPort,
      useValue: { value: config },
    },
  ],
  exports: [APP_CONFIG, AppConfigPort],
})
export class ConfigSetupModule {}
