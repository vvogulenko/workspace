import { inject } from '@angular/core';
import { Router } from '@angular/router';
import type { CanActivateFn } from '@angular/router';
import { map } from 'rxjs';
import { AuthSessionService } from './auth-session.service';

export const isAuthenticated: CanActivateFn = () => {
  const session = inject(AuthSessionService);
  const router = inject(Router);
  return session
    .restoreSession()
    .pipe(map((authenticated) => (authenticated ? true : router.parseUrl('/login'))));
};
