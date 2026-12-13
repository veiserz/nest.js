import type { RedisOptions } from "ioredis";

export interface RedisConnectionConfig {
  url?: string;
  options: RedisOptions;
}

export function getRedisConfig(): RedisConnectionConfig {
  const url = process.env.REDIS_URL;

  const options: RedisOptions = {
    host: process.env.REDIS_HOST ?? "127.0.0.1",
    port: Number(process.env.REDIS_PORT ?? "6379"),
    password: process.env.REDIS_PASSWORD || undefined,
    db: Number(process.env.REDIS_DB ?? "0"),
    keyPrefix: process.env.REDIS_KEY_PREFIX ?? "",
    maxRetriesPerRequest: 3,
    enableReadyCheck: true,
    lazyConnect: false,
    retryStrategy: (times: number) => Math.min(times * 200, 3000),
  };

  return { url, options };
}
