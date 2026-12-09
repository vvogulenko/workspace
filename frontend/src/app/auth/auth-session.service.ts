import { HttpErrorResponse } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { catchError, map, of, throwError } from 'rxjs';
import type { Observable } from 'rxjs';
import { AuthApiService } from './auth-api.service';
import { AuthSessionStore } from './store/auth-session.store';

@Service()
export class AuthSessionService {
  private readonly api = inject(AuthApiService);
  private readonly session = inject(AuthSessionStore);

  restoreSession(): Observable<boolean> {
    return this.api.getUser().pipe(
      map((user) => {
        this.session.setUser(user);
        return this.session.isAuthenticated();
      }),
      catchError((error: unknown) => {
        if (error instanceof HttpErrorResponse && error.status === 401) {
          this.session.setUser(null);
          return of(false);
        }

        return throwError(() => error);
      }),
    );
  }
}
