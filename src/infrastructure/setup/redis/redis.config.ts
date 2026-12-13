import type { RedisOptions } from "ioredis";
import { config } from "../config/config.js";

export interface RedisConnectionConfig {
  url?: string;
  options: RedisOptions;
}

export function getRedisConfig(): RedisConnectionConfig {
  const { url, host, port, password, db, keyPrefix } = config.redis;

  const options: RedisOptions = {
    host,
    port,
    password: password || undefined,
    db,
    keyPrefix,
    maxRetriesPerRequest: 3,
    enableReadyCheck: true,
    lazyConnect: false,
    retryStrategy: (times: number) => Math.min(times * 200, 3000),
  };

  return { url, options };
}
