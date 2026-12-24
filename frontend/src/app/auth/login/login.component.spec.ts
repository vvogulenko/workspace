import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthSessionStore } from '../store/auth-session.store';
import { LoginComponent } from './login.component';

describe('LoginComponent', () => {
  let fixture: ComponentFixture<LoginComponent>;
  let http: HttpTestingController;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LoginComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    document.cookie = 'XSRF-TOKEN=csrf-token; path=/';
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    fixture = TestBed.createComponent(LoginComponent);
    http = TestBed.inject(HttpTestingController);
    await fixture.whenStable();
  });

  afterEach(() => {
    document.cookie = 'XSRF-TOKEN=; Max-Age=0; path=/';
    http.verify();
  });

  function submitForm(): void {
    const page: HTMLElement = fixture.nativeElement;
    const form = page.querySelector('form')!;
    const email = form.querySelector<HTMLInputElement>('#login-email')!;
    email.value = 'alex@example.test';
    email.dispatchEvent(new Event('input', { bubbles: true }));
    const password = form.querySelector<HTMLInputElement>('#login-password')!;
    password.value = 'example-password';
    password.dispatchEvent(new Event('input', { bubbles: true }));
    form.dispatchEvent(new Event('submit', { cancelable: true }));
  }

  it('shows field errors on an empty submission without requesting CSRF', async () => {
    const page: HTMLElement = fixture.nativeElement;
    page.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    await fixture.whenStable();

    http.expectNone('/api/v1/auth/csrf');
    expect(page.querySelector('#login-email-error')?.textContent).toContain(
      'Enter your email address.',
    );
    expect(page.querySelector('#login-password-error')?.textContent).toContain(
      'Enter your password.',
    );
  });

  it('uses the existing cookie, blocks duplicate requests and navigates with the stored profile', async () => {
    submitForm();
    submitForm();
    await fixture.whenStable();
    const page: HTMLElement = fixture.nativeElement;
    expect(page.querySelector<HTMLButtonElement>('[type="submit"]')!.disabled).toBe(true);

    const login = http.expectOne({ method: 'POST', url: '/api/v1/auth/login' });
    expect(login.request.headers.get('X-XSRF-TOKEN')).toBe('csrf-token');
    expect(login.request.body).toEqual({
      email: 'alex@example.test',
      password: 'example-password',
    });
    const user = {
      id: '550e8400-e29b-41d4-a716-446655440000',
      email: 'alex@example.test',
      fullName: 'Alex Morgan',
      role: 'EMPLOYEE' as const,
      avatarUrl: null,
    };
    login.flush(user);
    await fixture.whenStable();

    expect(TestBed.inject(AuthSessionStore).user()).toEqual(user);
    expect(router.navigateByUrl).toHaveBeenCalledWith('/dashboard', { replaceUrl: true });
  });

  it('offers reload without replaying a rejected mutation', async () => {
    submitForm();
    http
      .expectOne('/api/v1/auth/login')
      .flush({ code: 'INVALID_CSRF_TOKEN' }, { status: 403, statusText: 'Forbidden' });
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Reload');
    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });

  it('clears an expired session on UNAUTHENTICATED', async () => {
    const session = TestBed.inject(AuthSessionStore);
    session.setUser({
      id: '123',
      email: 'user@example.test',
      fullName: 'Example',
      role: 'EMPLOYEE',
      avatarUrl: null,
    });
    submitForm();
    http
      .expectOne('/api/v1/auth/login')
      .flush({ code: 'UNAUTHENTICATED' }, { status: 401, statusText: 'Unauthorized' });
    await fixture.whenStable();
    expect(session.user()).toBeNull();
    expect(router.navigateByUrl).toHaveBeenCalledWith('/login', { replaceUrl: true });
  });

  it('shows a rejected login and enables submission again', async () => {
    submitForm();
    http.expectOne('/api/v1/auth/login').flush(null, { status: 401, statusText: 'Unauthorized' });
    await fixture.whenStable();

    const page: HTMLElement = fixture.nativeElement;
    expect(page.querySelector('[role="alert"]')?.textContent).toContain(
      'Invalid email or password.',
    );
    expect(page.querySelector<HTMLButtonElement>('[type="submit"]')!.disabled).toBe(false);
    expect(router.navigateByUrl).not.toHaveBeenCalled();
  });
});
