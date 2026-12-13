import { Inject, Injectable, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import type { Redis } from "ioredis";
import { REDIS_CLIENT, REDIS_SUBSCRIBER } from "../../../setup/redis/redis.module.js";

export type PubSubHandler<T = unknown> = (message: T, channel: string) => void | Promise<void>;

@Injectable()
export class RedisPubSubAdapter implements OnModuleInit, OnModuleDestroy {
  private readonly handlers = new Map<string, Set<PubSubHandler>>();

  constructor(
    @Inject(REDIS_CLIENT) private readonly publisher: Redis,
    @Inject(REDIS_SUBSCRIBER) private readonly subscriber: Redis,
  ) {}

  onModuleInit(): void {
    this.subscriber.on("message", (channel: string, rawPayload: string) => {
      const channelHandlers = this.handlers.get(channel);
      if (!channelHandlers || channelHandlers.size === 0) return;

      let parsed: unknown = rawPayload;
      try {
        parsed = JSON.parse(rawPayload);
      } catch {
        // Keep raw string when payload is not JSON
      }

      for (const handler of channelHandlers) {
        void handler(parsed, channel);
      }
    });
  }

  async onModuleDestroy(): Promise<void> {
    const activeChannels = Array.from(this.handlers.keys());
    if (activeChannels.length > 0) {
      await this.subscriber.unsubscribe(...activeChannels);
    }
    this.handlers.clear();
  }

  async publish<T>(channel: string, payload: T): Promise<number> {
    const serialized =
      typeof payload === "string" ? payload : JSON.stringify(payload);
    return this.publisher.publish(channel, serialized);
  }

  async subscribe<T = unknown>(
    channel: string,
    handler: PubSubHandler<T>,
  ): Promise<void> {
    let channelHandlers = this.handlers.get(channel);
    if (!channelHandlers) {
      channelHandlers = new Set();
      this.handlers.set(channel, channelHandlers);
      await this.subscriber.subscribe(channel);
    }
    channelHandlers.add(handler as PubSubHandler);
  }

  async unsubscribe<T = unknown>(
    channel: string,
    handler?: PubSubHandler<T>,
  ): Promise<void> {
    const channelHandlers = this.handlers.get(channel);
    if (!channelHandlers) return;

    if (handler) {
      channelHandlers.delete(handler as PubSubHandler);
    } else {
      channelHandlers.clear();
    }

    if (channelHandlers.size === 0) {
      this.handlers.delete(channel);
      await this.subscriber.unsubscribe(channel);
    }
  }
}
