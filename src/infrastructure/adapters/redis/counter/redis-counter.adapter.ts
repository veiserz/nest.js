import { Inject, Injectable } from "@nestjs/common";
import type { Redis } from "ioredis";
import { REDIS_CLIENT } from "../../../setup/redis/redis.module.js";

@Injectable()
export class RedisCounterAdapter {
  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}

  private counterKey(name: string): string {
    return `cnt:${name}`;
  }

  async increment(
    name: string,
    by = 1,
    ttlSeconds?: number,
  ): Promise<number> {
    const key = this.counterKey(name);
    const nextValue = await this.redis.incrby(key, by);

    if (ttlSeconds && ttlSeconds > 0 && nextValue === by) {
      await this.redis.expire(key, ttlSeconds);
    }

    return nextValue;
  }

  async decrement(name: string, by = 1): Promise<number> {
    return this.redis.decrby(this.counterKey(name), by);
  }

  async getCount(name: string): Promise<number> {
    const raw = await this.redis.get(this.counterKey(name));
    return raw ? Number(raw) : 0;
  }

  async reset(name: string): Promise<void> {
    await this.redis.unlink(this.counterKey(name));
  }
}
