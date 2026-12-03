import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { AuthService } from '../services/auth.service';

/**
 * Adds headers to every request sent to our API:
 * - Accept: we want JSON back.
 * - X-User: a custom header naming who made the change (URL-encoded, since
 *   header values can't hold characters like "é" or emoji).
 * Requests to other servers are left untouched.
 */
export const apiHeadersInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith(environment.apiUrl)) return next(req);

  const user = inject(AuthService).user();
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (user) headers['X-User'] = encodeURIComponent(user.name);

  // Requests are immutable: clone it with the extra headers.
  return next(req.clone({ setHeaders: headers }));
};
