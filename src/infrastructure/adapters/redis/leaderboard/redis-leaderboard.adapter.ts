import { Inject, Injectable } from "@nestjs/common";
import type { Redis } from "ioredis";
import { REDIS_CLIENT } from "../../../setup/redis/redis.module.js";

export interface LeaderboardEntry {
  member: string;
  score: number;
  rank: number;
}

@Injectable()
export class RedisLeaderboardAdapter {
  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}

  private boardKey(board: string): string {
    return `lb:${board}`;
  }

  async setScore(board: string, member: string, score: number): Promise<void> {
    await this.redis.zadd(this.boardKey(board), score, member);
  }

  async incrementScore(
    board: string,
    member: string,
    delta: number,
  ): Promise<number> {
    const updated = await this.redis.zincrby(this.boardKey(board), delta, member);
    return Number(updated);
  }

  async getTop(board: string, limit = 10): Promise<LeaderboardEntry[]> {
    const raw = await this.redis.zrevrange(
      this.boardKey(board),
      0,
      Math.max(0, limit - 1),
      "WITHSCORES",
    );

    const entries: LeaderboardEntry[] = [];
    for (let i = 0; i < raw.length; i += 2) {
      entries.push({
        member: raw[i],
        score: Number(raw[i + 1]),
        rank: i / 2 + 1,
      });
    }
    return entries;
  }

  async getMemberRank(
    board: string,
    member: string,
  ): Promise<LeaderboardEntry | null> {
    const key = this.boardKey(board);
    const [rank, score] = await Promise.all([
      this.redis.zrevrank(key, member),
      this.redis.zscore(key, member),
    ]);

    if (rank === null || score === null) return null;

    return {
      member,
      score: Number(score),
      rank: rank + 1,
    };
  }

  async removeMember(board: string, member: string): Promise<void> {
    await this.redis.zrem(this.boardKey(board), member);
  }
}
