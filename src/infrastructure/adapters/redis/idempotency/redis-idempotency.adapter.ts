import { Inject, Injectable } from "@nestjs/common";
import type { Redis } from "ioredis";
import { REDIS_CLIENT } from "../../../setup/redis/redis.module.js";

export type HttpIdempotencyResult<T> =
  | { status: "ACQUIRED" }
  | { status: "PROCESSING" }
  | { status: "COMPLETED"; response: T };

interface StoredHttpRecord<T> {
  state: "PROCESSING" | "COMPLETED";
  response?: T;
}

@Injectable()
export class RedisIdempotencyAdapter {
  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}

  async acquireEvent(eventId: string, ttlSeconds = 86400): Promise<boolean> {
    const result = await this.redis.set(
      `idemp:evt:${eventId}`,
      "1",
      "EX",
      ttlSeconds,
      "NX",
    );
    return result === "OK";
  }

  async releaseEvent(eventId: string): Promise<void> {
    await this.redis.unlink(`idemp:evt:${eventId}`);
  }

  async beginHttpRequest<T>(
    idempotencyKey: string,
    lockTtlSeconds = 60,
  ): Promise<HttpIdempotencyResult<T>> {
    const key = `idemp:http:${idempotencyKey}`;
    const processingPayload: StoredHttpRecord<T> = { state: "PROCESSING" };

    const acquired = await this.redis.set(
      key,
      JSON.stringify(processingPayload),
      "EX",
      lockTtlSeconds,
      "NX",
    );

    if (acquired === "OK") {
      return { status: "ACQUIRED" };
    }

    const raw = await this.redis.get(key);
    if (!raw) {
      return { status: "PROCESSING" };
    }

    const parsed = JSON.parse(raw) as StoredHttpRecord<T>;
    if (parsed.state === "COMPLETED" && parsed.response !== undefined) {
      return { status: "COMPLETED", response: parsed.response };
    }

    return { status: "PROCESSING" };
  }

  async completeHttpRequest<T>(
    idempotencyKey: string,
    response: T,
    ttlSeconds = 86400,
  ): Promise<void> {
    const record: StoredHttpRecord<T> = {
      state: "COMPLETED",
      response,
    };
    await this.redis.set(
      `idemp:http:${idempotencyKey}`,
      JSON.stringify(record),
      "EX",
      ttlSeconds,
    );
  }

  async abortHttpRequest(idempotencyKey: string): Promise<void> {
    await this.redis.unlink(`idemp:http:${idempotencyKey}`);
  }
}
