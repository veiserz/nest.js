import { Inject, Injectable } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import type { Redis } from "ioredis";
import { REDIS_CLIENT } from "../../../setup/redis/redis.module.js";

export interface DistributedLockHandle {
  key: string;
  token: string;
}

const RELEASE_LOCK_LUA = `
if redis.call("GET", KEYS[1]) == ARGV[1] then
  return redis.call("DEL", KEYS[1])
else
  return 0
end
`;

const EXTEND_LOCK_LUA = `
if redis.call("GET", KEYS[1]) == ARGV[1] then
  return redis.call("PEXPIRE", KEYS[1], ARGV[2])
else
  return 0
end
`;

@Injectable()
export class RedisLockAdapter {
  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}

  async acquire(
    resource: string,
    ttlMs: number,
  ): Promise<DistributedLockHandle | null> {
    const key = `lock:${resource}`;
    const token = randomUUID();
    const ok = await this.redis.set(key, token, "PX", ttlMs, "NX");
    return ok === "OK" ? { key, token } : null;
  }

  async release(handle: DistributedLockHandle): Promise<boolean> {
    const released = await this.redis.eval(
      RELEASE_LOCK_LUA,
      1,
      handle.key,
      handle.token,
    );
    return Number(released) === 1;
  }

  async extend(handle: DistributedLockHandle, ttlMs: number): Promise<boolean> {
    const extended = await this.redis.eval(
      EXTEND_LOCK_LUA,
      1,
      handle.key,
      handle.token,
      ttlMs,
    );
    return Number(extended) === 1;
  }

  async withLock<T>(
    resource: string,
    ttlMs: number,
    work: () => Promise<T>,
  ): Promise<T> {
    const handle = await this.acquire(resource, ttlMs);
    if (!handle) {
      throw new Error(`Could not acquire lock for resource: ${resource}`);
    }

    try {
      return await work();
    } finally {
      await this.release(handle);
    }
  }
}
