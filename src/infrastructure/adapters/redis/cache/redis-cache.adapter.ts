import { Injectable } from "@nestjs/common";
import { RedisCrudAdapter } from "../crud/redis-crud.adapter.js";

const NULL_SENTINEL = "__REDIS_NULL__";

@Injectable()
export class RedisCacheAdapter {
  constructor(private readonly crud: RedisCrudAdapter) {}

  async get<T>(key: string): Promise<T | null> {
    const value = await this.crud.getJson<T | typeof NULL_SENTINEL>(`cache:${key}`);
    if (value === NULL_SENTINEL) return null;
    return value;
  }

  async set<T>(
    key: string,
    value: T,
    ttlSeconds: number,
    jitterRatio = 0.1,
  ): Promise<void> {
    const maxJitter = Math.max(1, Math.floor(ttlSeconds * jitterRatio));
    const jitter = Math.floor(Math.random() * maxJitter);
    await this.crud.setJson(`cache:${key}`, value, ttlSeconds + jitter);
  }

  async getOrSet<T>(
    key: string,
    ttlSeconds: number,
    fetcher: () => Promise<T | null>,
    cacheNullSeconds = 30,
  ): Promise<T | null> {
    const raw = await this.crud.getJson<T | typeof NULL_SENTINEL>(`cache:${key}`);
    if (raw === NULL_SENTINEL) return null;
    if (raw !== null) return raw;

    const fresh = await fetcher();
    if (fresh === null) {
      await this.crud.setJson(`cache:${key}`, NULL_SENTINEL, cacheNullSeconds);
      return null;
    }

    await this.set(key, fresh, ttlSeconds);
    return fresh;
  }

  async invalidate(key: string): Promise<void> {
    await this.crud.delete(`cache:${key}`);
  }

  async invalidatePattern(pattern: string): Promise<number> {
    return this.crud.deleteByPattern(`cache:${pattern}`);
  }
}
