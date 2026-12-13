import { Inject, Injectable } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import type { Redis } from "ioredis";
import { REDIS_CLIENT } from "../../../setup/redis/redis.module.js";

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAtMs: number;
}

const SLIDING_WINDOW_LUA = `
local key = KEYS[1]
local now = tonumber(ARGV[1])
local window = tonumber(ARGV[2])
local limit = tonumber(ARGV[3])
local member = ARGV[4]

redis.call("ZREMRANGEBYSCORE", key, 0, now - window)
local count = redis.call("ZCARD", key)

if count >= limit then
  local oldest = redis.call("ZRANGE", key, 0, 0, "WITHSCORES")
  local resetAt = now + window
  if #oldest >= 2 then
    resetAt = tonumber(oldest[2]) + window
  end
  return {0, 0, resetAt}
end

redis.call("ZADD", key, now, member)
redis.call("PEXPIRE", key, window)
local remaining = limit - count - 1
return {1, remaining, now + window}
`;

@Injectable()
export class RedisRateLimiterAdapter {
  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}

  async consume(
    key: string,
    limit: number,
    windowMs: number,
  ): Promise<RateLimitResult> {
    const now = Date.now();
    const member = `${now}:${randomUUID()}`;

    const result = (await this.redis.eval(
      SLIDING_WINDOW_LUA,
      1,
      `rl:${key}`,
      now,
      windowMs,
      limit,
      member,
    )) as [number, number, number];

    return {
      allowed: Number(result[0]) === 1,
      remaining: Number(result[1]),
      resetAtMs: Number(result[2]),
    };
  }
}
