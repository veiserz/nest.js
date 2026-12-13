import {
  CallHandler,
  ExecutionContext,
  Inject,
  Injectable,
  NestInterceptor,
  Optional,
} from "@nestjs/common";
import { Observable } from "rxjs";
import { tap } from "rxjs/operators";
import { AppLoggerService } from "../logging/app-logger.service.js";

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  constructor(
    @Optional()
    @Inject(AppLoggerService)
    private readonly logger?: AppLoggerService,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const startMs = Date.now();
    const handlerName = `${context.getClass().name}.${context.getHandler().name}`;

    return next.handle().pipe(
      tap(() => {
        const durationMs = Date.now() - startMs;
        const msg = `${handlerName} completed in ${durationMs}ms`;
        if (this.logger) {
          this.logger.debug(msg, LoggingInterceptor.name);
        }
      }),
    );
  }
}
