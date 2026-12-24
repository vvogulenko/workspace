import { inject } from '@angular/core';
import { Router } from '@angular/router';
import type { CanActivateFn } from '@angular/router';
import { AuthSessionStore } from './store/auth-session.store';

export const isAuthenticated: CanActivateFn = () => {
  const session = inject(AuthSessionStore);
  const router = inject(Router);
  return session.isAuthenticated() ? true : router.parseUrl('/login');
};
