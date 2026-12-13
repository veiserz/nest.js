import { Inject, Injectable, UnauthorizedException } from "@nestjs/common";
import jwt from "jsonwebtoken";
import { randomUUID } from "node:crypto";
import {
  TokenPort,
  type AccessTokenPayload,
  type IssueTokenPairInput,
  type RefreshTokenPayload,
  type TokenPair,
} from "../../../modules/auth/ports/token.port.js";
import type { JwtSetupConfig } from "../../setup/jwt/jwt.config.js";
import { JWT_CONFIG } from "../../setup/jwt/jwt.module.js";

@Injectable()
export class JwtTokenAdapter extends TokenPort {
  constructor(
    @Inject(JWT_CONFIG) private readonly jwtConfig: JwtSetupConfig,
  ) {
    super();
  }

  signAccessToken(
    input: Omit<AccessTokenPayload, "jti" | "type" | "iat" | "exp">,
  ): { token: string; jti: string } {
    const jti = randomUUID();
    const payload: AccessTokenPayload = {
      ...input,
      jti,
      type: "access",
    };

    const token = jwt.sign(payload, this.jwtConfig.accessSecret, {
      expiresIn: this.jwtConfig.accessExpiresIn,
      issuer: this.jwtConfig.issuer,
    });

    return { token, jti };
  }

  signRefreshToken(
    input: Omit<RefreshTokenPayload, "jti" | "type" | "iat" | "exp">,
  ): { token: string; jti: string } {
    const jti = randomUUID();
    const payload: RefreshTokenPayload = {
      ...input,
      jti,
      type: "refresh",
    };

    const token = jwt.sign(payload, this.jwtConfig.refreshSecret, {
      expiresIn: this.jwtConfig.refreshExpiresIn,
      issuer: this.jwtConfig.issuer,
    });

    return { token, jti };
  }

  issueTokenPair(input: IssueTokenPairInput): TokenPair {
    const access = this.signAccessToken({
      sub: input.userId,
      email: input.email,
      roles: input.roles,
      sessionId: input.sessionId,
    });

    const refresh = this.signRefreshToken({
      sub: input.userId,
      sessionId: input.sessionId,
    });

    return {
      accessToken: access.token,
      refreshToken: refresh.token,
      accessJti: access.jti,
      refreshJti: refresh.jti,
    };
  }

  verifyAccessToken(token: string): AccessTokenPayload {
    const payload = this.verifyWithSecret<AccessTokenPayload>(
      token,
      this.jwtConfig.accessSecret,
    );

    if (payload.type !== "access") {
      throw new UnauthorizedException("Invalid access token type");
    }

    return payload;
  }

  verifyRefreshToken(token: string): RefreshTokenPayload {
    const payload = this.verifyWithSecret<RefreshTokenPayload>(
      token,
      this.jwtConfig.refreshSecret,
    );

    if (payload.type !== "refresh") {
      throw new UnauthorizedException("Invalid refresh token type");
    }

    return payload;
  }

  decode<T = AccessTokenPayload | RefreshTokenPayload>(token: string): T | null {
    const decoded = jwt.decode(token);
    if (!decoded || typeof decoded === "string") {
      return null;
    }
    return decoded as T;
  }

  private verifyWithSecret<T>(token: string, secret: string): T {
    try {
      return jwt.verify(token, secret, {
        issuer: this.jwtConfig.issuer,
      }) as T;
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        throw new UnauthorizedException("Token has expired");
      }
      throw new UnauthorizedException("Invalid authentication token");
    }
  }
}
