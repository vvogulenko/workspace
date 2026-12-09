import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { describe, expect, it, vi } from 'vitest';
import { routes } from './app.routes';
import { AuthSessionStore } from './auth/store/auth-session.store';

describe('Workspace routes', () => {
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
