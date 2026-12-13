import { Body, Controller, Get, Inject, Post, UsePipes } from "@nestjs/common";
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger";
import { ZodValidationPipe } from "../../utils/pipes/zod-validation.pipe.js";
import { AuthService } from "./auth.service.js";
import { LoginDto, LoginSchema, type LoginInput } from "./dto/login.dto.js";
import {
  RegisterDto,
  RegisterSchema,
  type RegisterInput,
} from "./dto/register.dto.js";

@ApiTags("Auth")
@Controller("auth")
export class AuthController {
  constructor(
    @Inject(AuthService) private readonly authService: AuthService,
  ) {}

  @Post("register")
  @ApiOperation({ summary: "Register a new user account" })
  @ApiBody({ type: RegisterDto })
  @ApiResponse({ status: 201, description: "User registered successfully" })
  @ApiResponse({ status: 400, description: "Zod validation failed" })
  @UsePipes(new ZodValidationPipe(RegisterSchema))
  register(@Body() body: RegisterInput) {
    return this.authService.register(body);
  }

  @Post("login")
  @ApiOperation({ summary: "Authenticate user and create a session" })
  @ApiBody({ type: LoginDto })
  @ApiResponse({ status: 201, description: "Session created" })
  @ApiResponse({ status: 400, description: "Zod validation failed" })
  @UsePipes(new ZodValidationPipe(LoginSchema))
  login(@Body() body: LoginInput) {
    return this.authService.login(body);
  }

  @Get("me")
  @ApiBearerAuth("JWT-Auth")
  @ApiOperation({ summary: "Get current authenticated user profile" })
  @ApiResponse({ status: 200, description: "Current user info" })
  @ApiResponse({ status: 401, description: "Missing or invalid JWT token" })
  me() {
    return this.authService.getProfile();
  }
}
