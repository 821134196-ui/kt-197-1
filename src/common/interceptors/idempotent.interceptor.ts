import { Injectable, NestInterceptor, ExecutionContext, CallHandler, ForbiddenException } from '@nestjs/common';
import { Observable } from 'rxjs';
import { Request } from 'express';

@Injectable()
export class IdempotentInterceptor implements NestInterceptor {
  private idempotencyCache = new Map<string, { timestamp: number; response: any }>();
  private readonly CACHE_TTL = 86400000;

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest<Request>();
    const idempotencyKey = request.headers['x-idempotency-key'] as string;

    if (!idempotencyKey) {
      return next.handle();
    }

    const cacheKey = `${request.method}:${request.url}:${idempotencyKey}`;
    const cached = this.idempotencyCache.get(cacheKey);

    if (cached && Date.now() - cached.timestamp < this.CACHE_TTL) {
      return new Observable((subscriber) => {
        subscriber.next(cached.response);
        subscriber.complete();
      });
    }

    return next.handle().pipe(
      (source) =>
        new Observable((subscriber) => {
          source.subscribe({
            next: (value) => {
              this.idempotencyCache.set(cacheKey, {
                timestamp: Date.now(),
                response: value,
              });
              subscriber.next(value);
            },
            error: (err) => subscriber.error(err),
            complete: () => subscriber.complete(),
          });
        }),
    );
  }

  cleanupExpired() {
    const now = Date.now();
    for (const [key, value] of this.idempotencyCache) {
      if (now - value.timestamp > this.CACHE_TTL) {
        this.idempotencyCache.delete(key);
      }
    }
  }
}
