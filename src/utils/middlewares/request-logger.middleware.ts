import { Inject, Injectable, NestMiddleware, Optional } from "@nestjs/common";
import type { NextFunction, Request, Response } from "express";
import { AppLoggerService } from "../logging/app-logger.service.js";

@Injectable()
export class RequestLoggerMiddleware implements NestMiddleware {
  constructor(
    @Optional()
    @Inject(AppLoggerService)
    private readonly logger?: AppLoggerService,
  ) {}

  use(req: Request, res: Response, next: NextFunction): void {
    const startMs = Date.now();
    const method = req.method;
    const url = req.originalUrl || req.url;

    res.on("finish", () => {
      const durationMs = Date.now() - startMs;
      const msg = `${method} ${url} ${res.statusCode} - ${durationMs}ms`;
      if (this.logger) {
        this.logger.log(msg, RequestLoggerMiddleware.name);
      } else {
        console.log(msg);
      }
    });

    next();
  }
}
