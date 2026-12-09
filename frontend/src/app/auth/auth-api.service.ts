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

@Service()
export class AuthApiService {
  private readonly http = inject(HttpClient);

  getUser(): Observable<AuthenticatedUser> {
    return this.http.get<AuthenticatedUser>(API_ENDPOINTS.auth.user);
  }
}
