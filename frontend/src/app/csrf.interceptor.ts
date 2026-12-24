import { HttpClient, HttpXsrfTokenExtractor } from '@angular/common/http';
import type { HttpInterceptorFn } from '@angular/common/http';
import { DOCUMENT, inject, Injectable } from '@angular/core';
import { finalize, map, shareReplay, switchMap } from 'rxjs';
import type { Observable } from 'rxjs';
import { API_ENDPOINTS, API_V1 } from './api-endpoints';

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS', 'TRACE']);
const XSRF_HEADER = 'X-XSRF-TOKEN';

@Injectable({ providedIn: 'root' })
class CsrfBootstrap {
  private readonly http = inject(HttpClient);
  private readonly tokens = inject(HttpXsrfTokenExtractor);
  private pending: Observable<string> | undefined;

  load(): Observable<string> {
    return (this.pending ??= this.http.get<void>(API_ENDPOINTS.auth.csrf).pipe(
      map(() => {
        const token = this.tokens.getToken();
        if (!token) {
          throw new Error('Workspace did not receive the CSRF cookie.');
        }
        return token;
      }),
      finalize(() => {
        this.pending = undefined;
      }),
      shareReplay({ bufferSize: 1, refCount: true }),
    ));
  }
}

export const csrfInterceptor: HttpInterceptorFn = (request, next) => {
  if (SAFE_METHODS.has(request.method)) {
    return next(request);
  }

  const document = inject(DOCUMENT);
  const url = new URL(request.url, document.baseURI);
  if (url.origin !== document.location?.origin || !url.pathname.startsWith(`${API_V1}/`)) {
    return next(request);
  }

  if (inject(HttpXsrfTokenExtractor).getToken()) {
    return next(request);
  }

  // Angular has already checked the cookie for this request. Attach the newly issued token.
  return inject(CsrfBootstrap)
    .load()
    .pipe(switchMap((token) => next(request.clone({ setHeaders: { [XSRF_HEADER]: token } }))));
};
