import {
  HttpErrorResponse,
  HttpEvent,
  HttpHandlerFn,
  HttpInterceptorFn,
  HttpRequest,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, Observable, throwError } from 'rxjs';
import { MessageService } from '../../app/services/message.service'; // проверьте точный путь к вашему сервису

export const serverErrorInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn
): Observable<HttpEvent<unknown>> => {
  const messageService: MessageService = inject(MessageService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse): Observable<never> => {
      if (error.status >= 500 && error.status < 600) {
        const userMessage: string = getServerErrorMessage(error.status);
        // Вызовите метод вашего MessageService (например, showError / add / show)
        messageService.showError(
          `Ошибка сервера (${error.status})`,
          'Внутренняя ошибка сервера. Пожалуйста, попробуйте повторить запрос позже.'
        );
      }

      return throwError(() => error);
    })
  );
};

function getServerErrorMessage(status: number): string {
  switch (status) {
    case 500:
      return 'Внутренняя ошибка сервера (500). Попробуйте повторить запрос позже.';
    case 502:
      return 'Сервер временно недоступен (502 Bad Gateway).';
    case 503:
      return 'Сервис временно недоступен из-за технических работ (503).';
    case 504:
      return 'Превышено время ожидания ответа от сервера (504).';
    default:
      return `Ошибка сервера (${status}). Пожалуйста, попробуйте позже.`;
  }
}
