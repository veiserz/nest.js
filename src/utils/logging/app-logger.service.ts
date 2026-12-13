import { Injectable, type LoggerService } from "@nestjs/common";
import { CorrelationContext } from "./correlation-context.js";

type LogLevel = "info" | "error" | "warn" | "debug" | "verbose";

@Injectable()
export class AppLoggerService implements LoggerService {
  log(message: unknown, context?: string): void {
    this.write("info", message, context);
  }

  error(message: unknown, trace?: string, context?: string): void {
    this.write("error", message, context, trace ? { trace } : undefined);
  }

  warn(message: unknown, context?: string): void {
    this.write("warn", message, context);
  }

  debug(message: unknown, context?: string): void {
    this.write("debug", message, context);
  }

  verbose(message: unknown, context?: string): void {
    this.write("verbose", message, context);
  }

  private write(
    level: LogLevel,
    message: unknown,
    context?: string,
    extra?: Record<string, unknown>,
  ): void {
    const entry = {
      timestamp: new Date().toISOString(),
      level,
      context: context ?? "Application",
      correlationId: CorrelationContext.getId() ?? null,
      message:
        typeof message === "string"
          ? message
          : message instanceof Error
            ? message.message
            : JSON.stringify(message),
      ...extra,
    };

    const line = JSON.stringify(entry);
    if (level === "error") {
      console.error(line);
      return;
    }
    if (level === "warn") {
      console.warn(line);
      return;
    }
    console.log(line);
  }
}
