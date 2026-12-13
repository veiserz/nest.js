import { Inject, Injectable } from "@nestjs/common";
import type { Redis } from "ioredis";
import { REDIS_CLIENT } from "../../../setup/redis/redis.module.js";

export interface SessionPayload {
  sessionId: string;
  userId: string;
  refreshTokenHash: string;
  userAgent?: string;
  ip?: string;
}

export type RefreshRotationResult =
  | { status: "ROTATED" }
  | { status: "NOT_FOUND" }
  | { status: "REUSE_DETECTED" };

@Injectable()
export class RedisSessionAdapter {
  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}

  private sessionKey(sessionId: string): string {
    return `auth:session:${sessionId}`;
  }

  private userSessionsKey(userId: string): string {
    return `auth:user-sessions:${userId}`;
  }

  async createSession(payload: SessionPayload, ttlSeconds: number): Promise<void> {
    const sKey = this.sessionKey(payload.sessionId);
    const uKey = this.userSessionsKey(payload.userId);

    await this.redis
      .multi()
      .hset(sKey, {
        userId: payload.userId,
        refreshTokenHash: payload.refreshTokenHash,
        userAgent: payload.userAgent ?? "",
        ip: payload.ip ?? "",
        createdAt: new Date().toISOString(),
      })
      .expire(sKey, ttlSeconds)
      .sadd(uKey, payload.sessionId)
      .expire(uKey, ttlSeconds)
      .exec();
  }

  async getSession(sessionId: string): Promise<Record<string, string> | null> {
    const data = await this.redis.hgetall(this.sessionKey(sessionId));
    return Object.keys(data).length > 0 ? data : null;
  }

  async rotateRefreshToken(
    sessionId: string,
    expectedOldHash: string,
    newHash: string,
    ttlSeconds: number,
  ): Promise<RefreshRotationResult> {
    const sKey = this.sessionKey(sessionId);
    const session = await this.redis.hgetall(sKey);

    if (Object.keys(session).length === 0) {
      return { status: "NOT_FOUND" };
    }

    if (session.refreshTokenHash !== expectedOldHash) {
      await this.revokeAllUserSessions(session.userId);
      return { status: "REUSE_DETECTED" };
    }

    await this.redis
      .multi()
      .hset(sKey, "refreshTokenHash", newHash)
      .expire(sKey, ttlSeconds)
      .exec();

    return { status: "ROTATED" };
  }

  async revokeSession(sessionId: string, userId: string): Promise<void> {
    await this.redis
      .multi()
      .unlink(this.sessionKey(sessionId))
      .srem(this.userSessionsKey(userId), sessionId)
      .exec();
  }

  async revokeAllUserSessions(userId: string): Promise<void> {
    const uKey = this.userSessionsKey(userId);
    const sessionIds = await this.redis.smembers(uKey);
    const keysToDelete = [uKey, ...sessionIds.map((id) => this.sessionKey(id))];
    await this.redis.unlink(...keysToDelete);
  }

  async blacklistJwt(jti: string, expUnixSeconds: number): Promise<void> {
    const remaining = expUnixSeconds - Math.floor(Date.now() / 1000);
    if (remaining <= 0) return;
    await this.redis.set(`auth:blacklist:${jti}`, "1", "EX", remaining);
  }

  async isJwtBlacklisted(jti: string): Promise<boolean> {
    return (await this.redis.exists(`auth:blacklist:${jti}`)) === 1;
  }
}
