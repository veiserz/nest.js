import { Global, Module } from "@nestjs/common";
import { RedisSetupModule } from "../../setup/redis/redis.module.js";
import { RedisCacheAdapter } from "./cache/redis-cache.adapter.js";
import { RedisCounterAdapter } from "./counter/redis-counter.adapter.js";
import { RedisCrudAdapter } from "./crud/redis-crud.adapter.js";
import { RedisIdempotencyAdapter } from "./idempotency/redis-idempotency.adapter.js";
import { RedisLeaderboardAdapter } from "./leaderboard/redis-leaderboard.adapter.js";
import { RedisLockAdapter } from "./lock/redis-lock.adapter.js";
import { RedisPubSubAdapter } from "./pubsub/redis-pubsub.adapter.js";
import { RedisRateLimiterAdapter } from "./rate-limit/redis-rate-limiter.adapter.js";
import { RedisSessionAdapter } from "./session/redis-session.adapter.js";

const REDIS_ADAPTERS = [
  RedisCrudAdapter,
  RedisCacheAdapter,
  RedisIdempotencyAdapter,
  RedisSessionAdapter,
  RedisRateLimiterAdapter,
  RedisLeaderboardAdapter,
  RedisCounterAdapter,
  RedisLockAdapter,
  RedisPubSubAdapter,
];

@Global()
@Module({
  imports: [RedisSetupModule],
  providers: REDIS_ADAPTERS,
  exports: REDIS_ADAPTERS,
})
export class RedisAdaptersModule {}
