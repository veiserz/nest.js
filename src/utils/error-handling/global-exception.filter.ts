import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Inject,
  Optional,
} from "@nestjs/common";
import type { Request, Response } from "express";
import { config } from "../../infrastructure/setup/config/config.js";
import { AppLoggerService } from "../logging/app-logger.service.js";
import { CorrelationContext } from "../logging/correlation-context.js";
import { BaseDomainException } from "./base-domain.exception.js";
import type { ErrorResponse } from "./error-response.schema.js";

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  constructor(
    @Optional()
    @Inject(AppLoggerService)
    private readonly logger?: AppLoggerService,
  ) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const request = ctx.getRequest<Request>();
    const response = ctx.getResponse<Response>();

    let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
    let code = "INTERNAL_SERVER_ERROR";
    let message = "An unexpected error occurred";
    let details: unknown;

    if (exception instanceof BaseDomainException) {
      statusCode = exception.getStatus();
      code = exception.errorCode;
      message = exception.message;
      details = exception.details;
    } else if (exception instanceof HttpException) {
      statusCode = exception.getStatus();
      const res = exception.getResponse();

      if (typeof res === "string") {
        message = res;
        code = `HTTP_${statusCode}`;
      } else if (typeof res === "object" && res !== null) {
        const body = res as Record<string, unknown>;
        message =
          typeof body.message === "string"
            ? body.message
            : Array.isArray(body.message)
              ? body.message.join(", ")
              : exception.message;
        code = typeof body.code === "string" ? body.code : `HTTP_${statusCode}`;
        details = body.errors ?? body.details;
      }
    } else if (exception instanceof Error) {
      if (!config.app.isProduction) {
        message = exception.message;
      }
      this.logger?.error(
        exception.message,
        exception.stack,
        GlobalExceptionFilter.name,
      );
    }

    const payload: ErrorResponse = {
      success: false,
      statusCode,
      code,
      message,
      path: request.originalUrl || request.url,
      correlationId: CorrelationContext.getId() ?? null,
      timestamp: new Date().toISOString(),
      ...(details !== undefined ? { details } : {}),
    };

    response.status(statusCode).json(payload);
  }
}
