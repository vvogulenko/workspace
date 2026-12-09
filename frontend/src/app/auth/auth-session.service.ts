import { HttpErrorResponse } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { catchError, map, of, switchMap, tap, throwError } from 'rxjs';
import type { Observable } from 'rxjs';
import { AuthApiService } from './auth-api.service';
import type { AuthenticatedUser, RegistrationRequest } from './auth-api.service';
import { AuthSessionStore } from './store/auth-session.store';

@Service()
export class AuthSessionService {
  private readonly api = inject(AuthApiService);
  private readonly session = inject(AuthSessionStore);

  login(email: string, password: string): Observable<AuthenticatedUser> {
    return this.api.getCsrfToken().pipe(
      switchMap(() => this.api.login(email, password)),
      tap((user) => this.session.setUser(user)),
    );
  }

  register(request: RegistrationRequest): Observable<AuthenticatedUser> {
    return this.api.getCsrfToken().pipe(switchMap(() => this.api.register(request)));
  }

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
