export interface AccessTokenPayload {
  sub: string;
  email: string;
  roles: string[];
  sessionId: string;
  jti: string;
  type: "access";
  iat?: number;
  exp?: number;
}

export interface RefreshTokenPayload {
  sub: string;
  sessionId: string;
  jti: string;
  type: "refresh";
  iat?: number;
  exp?: number;
}

export interface IssueTokenPairInput {
  userId: string;
  email: string;
  roles: string[];
  sessionId: string;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  accessJti: string;
  refreshJti: string;
}

export abstract class TokenPort {
  abstract signAccessToken(
    input: Omit<AccessTokenPayload, "jti" | "type" | "iat" | "exp">,
  ): { token: string; jti: string };

  abstract signRefreshToken(
    input: Omit<RefreshTokenPayload, "jti" | "type" | "iat" | "exp">,
  ): { token: string; jti: string };

  abstract issueTokenPair(input: IssueTokenPairInput): TokenPair;

  abstract verifyAccessToken(token: string): AccessTokenPayload;

  abstract verifyRefreshToken(token: string): RefreshTokenPayload;

  abstract decode<T = AccessTokenPayload | RefreshTokenPayload>(
    token: string,
  ): T | null;
}
