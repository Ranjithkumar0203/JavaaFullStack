import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { API_CONFIG } from './api-config';
import { AuthService } from './auth.service';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(AuthService);
  const config = inject(API_CONFIG);

  if (request.url !== config.baseUrl && !request.url.startsWith(`${config.baseUrl}/`)) {
    return next(request);
  }

  let headers = request.headers.set(config.clientHeaderName, config.clientHeaderValue);
  const token = auth.token();
  if (token) {
    headers = headers.set('Authorization', `Bearer ${token}`);
  }

  return next(request.clone({ headers }));
};
