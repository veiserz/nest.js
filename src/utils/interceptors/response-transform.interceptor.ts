import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from "@nestjs/common";
import { Observable } from "rxjs";
import { map } from "rxjs/operators";
import { CorrelationContext } from "../logging/correlation-context.js";

export interface ApiEnvelope<T> {
  success: true;
  data: T;
  correlationId: string | null;
  timestamp: string;
}

@Injectable()
export class ResponseTransformInterceptor<T>
  implements NestInterceptor<T, ApiEnvelope<T>>
{
  intercept(
    _context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<ApiEnvelope<T>> {
    return next.handle().pipe(
      map((data) => ({
        success: true as const,
        data,
        correlationId: CorrelationContext.getId() ?? null,
        timestamp: new Date().toISOString(),
      })),
    );
  }
}
