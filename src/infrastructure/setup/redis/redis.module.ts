import { Global, Inject, Module, OnModuleDestroy } from "@nestjs/common";
import { Redis } from "ioredis";
import { getRedisConfig } from "./redis.config.js";

export const REDIS_CLIENT = Symbol("REDIS_CLIENT");
export const REDIS_SUBSCRIBER = Symbol("REDIS_SUBSCRIBER");

function createRedisClient(): Redis {
  const { url, options } = getRedisConfig();
  return url ? new Redis(url, options) : new Redis(options);
}

@Global()
@Module({
  providers: [
    {
      provide: REDIS_CLIENT,
      useFactory: () => createRedisClient(),
    },
    {
      provide: REDIS_SUBSCRIBER,
      useFactory: (primaryClient: Redis) => primaryClient.duplicate(),
      inject: [REDIS_CLIENT],
    },
  ],
  exports: [REDIS_CLIENT, REDIS_SUBSCRIBER],
})
export class RedisSetupModule implements OnModuleDestroy {
  constructor(
    @Inject(REDIS_CLIENT) private readonly client: Redis,
    @Inject(REDIS_SUBSCRIBER) private readonly subscriber: Redis,
  ) {}

  async onModuleDestroy(): Promise<void> {
    await Promise.allSettled([this.subscriber.quit(), this.client.quit()]);
  }
}
