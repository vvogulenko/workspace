import { HttpErrorResponse } from '@angular/common/http';
import { inject, Service, signal } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import type { Observable } from 'rxjs';
import { AuthApiService } from './auth-api.service';
import type { AuthenticatedUser, RegistrationRequest } from './auth-api.service';
import { AuthSessionStore } from './store/auth-session.store';

@Service()
export class AuthSessionService {
  private readonly api = inject(AuthApiService);
  private readonly session = inject(AuthSessionStore);
  private readonly router = inject(Router);
  readonly needsReload = signal(false);

  reload(): void {
    window.location.reload();
  }

  private readonly handleError = (error: unknown) => {
    if (!(error instanceof HttpErrorResponse)) return;
    if (error.status === 403 && error.error?.code === 'INVALID_CSRF_TOKEN') {
      this.needsReload.set(true);
    } else if (error.status === 401 && error.error?.code === 'UNAUTHENTICATED') {
      this.session.setUser(null);
      void this.router.navigateByUrl('/login', { replaceUrl: true });
    }
  };

  login(email: string, password: string): Observable<AuthenticatedUser> {
    return this.api
      .login(email, password)
      .pipe(tap({ next: (user) => this.session.setUser(user), error: this.handleError }));
  }

  register(request: RegistrationRequest): Observable<AuthenticatedUser> {
    return this.api.register(request).pipe(tap({ error: this.handleError }));
  }
}
