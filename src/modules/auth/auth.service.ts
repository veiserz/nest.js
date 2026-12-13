import { Injectable } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import type { LoginInput } from "./dto/login.dto.js";
import type { RegisterInput } from "./dto/register.dto.js";

@Injectable()
export class AuthService {
  register(input: RegisterInput) {
    return {
      userId: randomUUID(),
      email: input.email,
      fullName: input.fullName,
      status: "PENDING_EVENT_PERSISTENCE",
    };
  }

  login(input: LoginInput) {
    return {
      sessionId: randomUUID(),
      email: input.email,
      tokenType: "Bearer",
      expiresIn: "15m",
    };
  }

  getProfile() {
    return {
      message: "Authenticated profile endpoint ready for JwtAuthGuard wiring",
    };
  }
}
