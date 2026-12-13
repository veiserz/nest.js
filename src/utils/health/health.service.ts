import { Inject, Injectable } from "@nestjs/common";
import type { AppConfig } from "../../infrastructure/setup/config/config.js";
import { APP_CONFIG } from "../../infrastructure/setup/config/config.module.js";

@Injectable()
export class HealthService {
  constructor(@Inject(APP_CONFIG) private readonly appConfig: AppConfig) {}

  getLiveness() {
    return {
      status: "ok",
      service: this.appConfig.app.name,
      environment: this.appConfig.app.env,
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    };
  }

  getReadiness() {
    return {
      status: "ready",
      service: this.appConfig.app.name,
      configuredAdapters: {
        postgres: `${this.appConfig.postgres.host}:${this.appConfig.postgres.port}`,
        redis: `${this.appConfig.redis.host}:${this.appConfig.redis.port}`,
        rabbitmq: this.appConfig.rabbitmq.exchange,
        elasticsearch: this.appConfig.elasticsearch.node,
      },
      timestamp: new Date().toISOString(),
    };
  }
}
