import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import type { Observable } from 'rxjs';
import { API_ENDPOINTS } from '../api-endpoints';

export interface AuthenticatedUser {
  readonly id: string;
  readonly email: string;
  readonly fullName: string;
  readonly role: 'ADMIN' | 'MANAGER' | 'EMPLOYEE';
  readonly avatarUrl: string | null;
}

export interface RegistrationRequest {
  readonly fullName: string;
  readonly email: string;
  readonly password: string;
}

@Service()
export class AuthApiService {
  private readonly http = inject(HttpClient);

  getCsrfToken(): Observable<void> {
    return this.http.get<void>(API_ENDPOINTS.auth.csrf);
  }

  login(email: string, password: string): Observable<AuthenticatedUser> {
    return this.http.post<AuthenticatedUser>(API_ENDPOINTS.auth.login, { email, password });
  }

  register(request: RegistrationRequest): Observable<AuthenticatedUser> {
    return this.http.post<AuthenticatedUser>(API_ENDPOINTS.auth.register, request);
  }

  getUser(): Observable<AuthenticatedUser> {
    return this.http.get<AuthenticatedUser>(API_ENDPOINTS.auth.user);
  }
}
