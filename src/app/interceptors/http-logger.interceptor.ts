import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandlerFn,
  HttpInterceptorFn,
  HttpRequest,
  HttpResponse,
} from '@angular/common/http';
import { Observable, tap } from 'rxjs';

export const httpLoggerInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
): Observable<HttpEvent<unknown>> => {
  const startedAt: number = performance.now();

  return next(req).pipe(
    tap({
      next: (event: HttpEvent<unknown>): void => {
        if (event instanceof HttpResponse) {
          const durationMs: string = (performance.now() - startedAt).toFixed(2);
          console.log(
            `[HTTP] ${req.method} ${req.urlWithParams} | Статус: ${event.status} | Время: ${durationMs} мс`
          );
        }
      },
      error: (error: HttpErrorResponse): void => {
        const durationMs: string = (performance.now() - startedAt).toFixed(2);
        console.error(
          `[HTTP ERROR] ${req.method} ${req.urlWithParams} | Статус: ${error.status} | Время: ${durationMs} мс`,
          error.message
        );
      },
    })
  );
};