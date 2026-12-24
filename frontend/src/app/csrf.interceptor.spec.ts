import {
  HttpClient,
  HttpXsrfTokenExtractor,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { csrfInterceptor } from './csrf.interceptor';

describe('CSRF interceptor', () => {
  it('shares the bootstrap request and fetches a fresh cookie after rotation', () => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([csrfInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    const token = vi
      .spyOn(TestBed.inject(HttpXsrfTokenExtractor), 'getToken')
      .mockReturnValue(null);
    const client = TestBed.inject(HttpClient);
    const http = TestBed.inject(HttpTestingController);
    const csrfUrl = '/api/v1/auth/csrf';

    client.post('/api/v1/example', {}).subscribe();
    client.delete('/api/v1/example/123').subscribe();
    const csrf = http.expectOne({ method: 'GET', url: csrfUrl });
    http.expectNone((request) => request.method !== 'GET');
    token.mockReturnValue('initial-token');
    csrf.flush(null);

    for (const method of ['POST', 'DELETE']) {
      const mutation = http.expectOne((request) => request.method === method);
      expect(mutation.request.headers.get('X-XSRF-TOKEN')).toBe('initial-token');
      mutation.flush(null);
    }

    token.mockReturnValue(null);
    client.patch('/api/v1/example/123', {}).subscribe();
    const refresh = http.expectOne({ method: 'GET', url: csrfUrl });
    token.mockReturnValue('rotated-token');
    refresh.flush(null);
    const mutation = http.expectOne({ method: 'PATCH', url: '/api/v1/example/123' });
    expect(mutation.request.headers.get('X-XSRF-TOKEN')).toBe('rotated-token');
    mutation.flush(null);
    http.verify();
  });
});
