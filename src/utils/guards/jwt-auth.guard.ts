import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  Optional,
  SetMetadata,
  UnauthorizedException,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import type { Request } from "express";
import { RedisSessionAdapter } from "../../infrastructure/adapters/redis/session/redis-session.adapter.js";
import {
  TokenPort,
  type AccessTokenPayload,
} from "../../modules/auth/ports/token.port.js";

export const IS_PUBLIC_KEY = "isPublic";
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

export interface AuthenticatedRequest extends Request {
  user?: AccessTokenPayload;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    @Inject(Reflector) private readonly reflector: Reflector,
    @Inject(TokenPort) private readonly tokenPort: TokenPort,
    @Optional()
    @Inject(RedisSessionAdapter)
    private readonly sessionAdapter?: RedisSessionAdapter,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const authHeader = request.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw new UnauthorizedException("Missing Bearer access token");
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      throw new UnauthorizedException("Empty Bearer access token");
    }

    const payload = this.tokenPort.verifyAccessToken(token);

    if (this.sessionAdapter) {
      const blacklisted = await this.sessionAdapter.isJwtBlacklisted(
        payload.jti,
      );
      if (blacklisted) {
        throw new UnauthorizedException("Token has been revoked");
      }
    }

    request.user = payload;
    return true;
  }
}
