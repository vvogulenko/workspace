import { HttpXsrfTokenExtractor, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { describe, expect, it, vi } from 'vitest';
import { routes } from './app.routes';
import { AuthSessionStore } from './auth/store/auth-session.store';
import { csrfInterceptor } from './csrf.interceptor';

describe('Workspace routes', () => {
  it('registers from the public sign-up route and returns to sign-in without a session', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        provideHttpClient(withInterceptors([csrfInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    const http = TestBed.inject(HttpTestingController);
    const token = vi
      .spyOn(TestBed.inject(HttpXsrfTokenExtractor), 'getToken')
      .mockReturnValue(null);
    const harness = await RouterTestingHarness.create('/login');
    const signUp =
      harness.routeNativeElement?.querySelector<HTMLAnchorElement>('a[href="/register"]');
    expect(signUp?.textContent?.trim()).toBe('Sign up');

    await harness.navigateByUrl('/register');
    const form = harness.routeNativeElement?.querySelector('form');
    expect(form).toBeTruthy();
    const details = {
      fullName: 'Alex Morgan',
      email: 'alex@example.test',
      password: 'example-password',
    };
    const fields = [
      ['register-name', details.fullName],
      ['register-email', details.email],
      ['register-password', details.password],
    ] as const;
    for (const [id, value] of fields) {
      const input = form!.querySelector<HTMLInputElement>(`#${id}`)!;
      input.value = value;
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }
    const submit = () => form!.dispatchEvent(new Event('submit', { cancelable: true }));
    const register = () => {
      const request = http.expectOne({ method: 'POST', url: '/api/v1/auth/register' });
      expect(request.request.body).toEqual(details);
      expect(request.request.headers.get('X-XSRF-TOKEN')).toBe('csrf-token');
      return request;
    };

    submit();
    const csrf = http.expectOne({ method: 'GET', url: '/api/v1/auth/csrf' });
    token.mockReturnValue('csrf-token');
    csrf.flush(null, { status: 204, statusText: 'No Content' });
    register().flush(null, { status: 409, statusText: 'Conflict' });
    await harness.fixture.whenStable();
    expect(form?.querySelector('[role="alert"]')?.textContent).toContain('already exists');

    submit();
    http.expectNone('/api/v1/auth/csrf');
    register().flush(
      {
        fullName: details.fullName,
        email: details.email,
        id: '550e8400-e29b-41d4-a716-446655440000',
        role: 'EMPLOYEE',
        avatarUrl: null,
      },
      { status: 201, statusText: 'Created' },
    );
    await vi.waitFor(() => expect(TestBed.inject(Router).url).toBe('/login'));
    expect(TestBed.inject(AuthSessionStore).user()).toBeNull();
    http.verify();
  });

  it.each(['/', '/dashboard'])('opens the dashboard inside the workspace from %s', async (url) => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    });
    const http = TestBed.inject(HttpTestingController);
    const navigation = RouterTestingHarness.create(url);
    const request = await vi.waitFor(() =>
      http.expectOne({ method: 'GET', url: '/api/v1/auth/user' }),
    );
    const user = {
      id: '550e8400-e29b-41d4-a716-446655440000',
      email: 'alex@example.test',
      fullName: 'Alex Morgan',
      role: 'EMPLOYEE',
      avatarUrl: null,
    };
    request.flush(user);
    const harness = await navigation;
    http.verify();
    const layout = harness.routeNativeElement;

    const session = TestBed.inject(AuthSessionStore);
    expect(session.user()).toEqual(user);
    expect(session.isAuthenticated()).toBe(true);
    expect(TestBed.inject(Router).url).toBe('/dashboard');
    expect(layout?.querySelector('main h1')?.textContent).toBe('Dashboard');

    const toggle = layout?.querySelector<HTMLButtonElement>(
      'button[aria-controls="workspace-sidebar"]',
    );
    toggle?.click();
    harness.detectChanges();

    expect(toggle?.getAttribute('aria-expanded')).toBe('false');
    expect(layout?.querySelector('main h1')?.textContent).toBe('Dashboard');
  });
});
