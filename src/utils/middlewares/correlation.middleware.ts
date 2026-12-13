import { Injectable, NestMiddleware } from "@nestjs/common";
import { randomUUID } from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { CorrelationContext } from "../logging/correlation-context.js";

export const CORRELATION_ID_HEADER = "x-correlation-id";

@Injectable()
export class CorrelationMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction): void {
    const incomingId = req.header(CORRELATION_ID_HEADER);
    const correlationId = incomingId?.trim() || randomUUID();

    res.setHeader(CORRELATION_ID_HEADER, correlationId);

    CorrelationContext.run(correlationId, () => {
      next();
    });
  }
}
