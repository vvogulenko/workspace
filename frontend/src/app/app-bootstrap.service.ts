import { HttpClient } from '@angular/common/http';
import { inject, InjectionToken, isDevMode, Service, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { API_ENDPOINTS } from './api-endpoints';
import type { AuthenticatedUser } from './auth/auth-api.service';
import { AuthSessionStore } from './auth/store/auth-session.store';

export const DEVELOPMENT_MODE = new InjectionToken<boolean>('Development mode', {
  factory: isDevMode,
});

function isUser(value: unknown): value is AuthenticatedUser {
  if (!value || typeof value !== 'object') return false;
  const user = value as Partial<AuthenticatedUser>;
  return (
    typeof user.id === 'string' &&
    user.id.length > 0 &&
    typeof user.email === 'string' &&
    typeof user.fullName === 'string' &&
    (user.role === 'ADMIN' || user.role === 'MANAGER' || user.role === 'EMPLOYEE') &&
    (user.avatarUrl === null || typeof user.avatarUrl === 'string')
  );
}

@Service()
export class AppBootstrapService {
  private readonly http = inject(HttpClient);
  private readonly session = inject(AuthSessionStore);
  private readonly development = inject(DEVELOPMENT_MODE);
  private readonly status = signal<'initializing' | 'ready' | 'error'>('initializing');
  readonly state = this.status.asReadonly();

  async initialize(): Promise<void> {
    try {
      const response = await firstValueFrom(
        this.http.get<{ user: unknown }>(
          API_ENDPOINTS.bootstrap,
          this.development ? {} : { timeout: 10_000 },
        ),
      );
      if (response?.user !== null && !isUser(response?.user)) {
        throw new Error('Invalid bootstrap response');
      }
      this.session.setUser(response.user);
      this.status.set('ready');
    } catch {
      this.status.set('error');
    }
  }
}
