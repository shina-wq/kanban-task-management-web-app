import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

export const apiErrorInterceptor: HttpInterceptorFn = (req, next) =>
  next(req).pipe(
    catchError((error: HttpErrorResponse) => throwError(() => new Error(errorMessage(error)))),
  );

// A friendly message for an HTTP error, based on its status code.
function errorMessage(error: HttpErrorResponse): string {
  if (error.status === 0) return "Can't reach the server. Check your connection.";
  if (error.status === 404) return 'That item no longer exists on the server.';
  if (error.status >= 500) return 'The server had a problem. Please try again.';
  return 'Something went wrong. Please try again.';
}
