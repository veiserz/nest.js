import type { SignOptions } from "jsonwebtoken";
import { config } from "../config/config.js";

export interface JwtSetupConfig {
  issuer: string;
  accessSecret: string;
  accessExpiresIn: SignOptions["expiresIn"];
  refreshSecret: string;
  refreshExpiresIn: SignOptions["expiresIn"];
}

export function getJwtConfig(): JwtSetupConfig {
  return {
    issuer: config.app.name,
    accessSecret: config.jwt.accessSecret,
    accessExpiresIn: config.jwt.accessExpiresIn as SignOptions["expiresIn"],
    refreshSecret: config.jwt.refreshSecret,
    refreshExpiresIn: config.jwt.refreshExpiresIn as SignOptions["expiresIn"],
  };
}
