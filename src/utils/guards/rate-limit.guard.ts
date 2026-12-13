import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  Optional,
  SetMetadata,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import type { Response } from "express";
import { RedisRateLimiterAdapter } from "../../infrastructure/adapters/redis/rate-limit/redis-rate-limiter.adapter.js";
import type { AuthenticatedRequest } from "./jwt-auth.guard.js";

export interface RateLimitOptions {
  limit: number;
  windowMs: number;
}

export const RATE_LIMIT_KEY = "rateLimit";
export const RateLimit = (limit: number, windowMs: number) =>
  SetMetadata(RATE_LIMIT_KEY, { limit, windowMs } satisfies RateLimitOptions);

const DEFAULT_RATE_LIMIT: RateLimitOptions = {
  limit: 100,
  windowMs: 60_000,
};

@Injectable()
export class RateLimitGuard implements CanActivate {
  constructor(
    @Inject(Reflector) private readonly reflector: Reflector,
    @Optional()
    @Inject(RedisRateLimiterAdapter)
    private readonly rateLimiter?: RedisRateLimiterAdapter,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (!this.rateLimiter) {
      return true;
    }

    const options =
      this.reflector.getAllAndOverride<RateLimitOptions>(RATE_LIMIT_KEY, [
        context.getHandler(),
        context.getClass(),
      ]) ?? DEFAULT_RATE_LIMIT;

    const http = context.switchToHttp();
    const request = http.getRequest<AuthenticatedRequest>();
    const response = http.getResponse<Response>();

    const identity = request.user?.sub ?? request.ip ?? "anonymous";
    const routeKey = `${request.method}:${request.route?.path ?? request.path}:${identity}`;

    const result = await this.rateLimiter.consume(
      routeKey,
      options.limit,
      options.windowMs,
    );

    response.setHeader("X-RateLimit-Limit", String(options.limit));
    response.setHeader("X-RateLimit-Remaining", String(result.remaining));
    response.setHeader(
      "X-RateLimit-Reset",
      String(Math.ceil(result.resetAtMs / 1000)),
    );

    if (!result.allowed) {
      throw new HttpException(
        {
          code: "RATE_LIMIT_EXCEEDED",
          message: "Too many requests, please try again later",
        },
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    return true;
  }
}
