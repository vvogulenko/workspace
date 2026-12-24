import { HttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationInitStatus } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from './app';
import { appConfig } from './app.config';
import { AppBootstrapService, DEVELOPMENT_MODE } from './app-bootstrap.service';
import { AuthSessionStore } from './auth/store/auth-session.store';

describe('Application initialization', () => {
  function start(production = false) {
    TestBed.configureTestingModule({
      providers: [
        ...appConfig.providers,
        provideHttpClientTesting(),
        ...(production ? [{ provide: DEVELOPMENT_MODE, useValue: false }] : []),
      ],
    });
    const init = TestBed.inject(ApplicationInitStatus);
    const http = TestBed.inject(HttpTestingController);
    const request = http.expectOne({ method: 'GET', url: '/api/v1/bootstrap' });
    const state = TestBed.inject(AppBootstrapService).state;
    expect(state()).toBe('initializing');
    expect(init.done).toBe(false);
    return { request, state, done: init.donePromise, http };
  }

  afterEach(() => {
    vi.useRealTimers();
    document.cookie = 'XSRF-TOKEN=; Max-Age=0; path=/';
    TestBed.inject(HttpTestingController).verify();
  });

  it('waits for anonymous bootstrap beyond 10 seconds in development', async () => {
    vi.useFakeTimers();
    document.cookie = 'XSRF-TOKEN=sample; path=/';
    const { request, state, done } = start();
    expect(request.request.headers.has('X-XSRF-TOKEN')).toBe(false);
    expect(request.request.timeout).toBeUndefined();
    await vi.advanceTimersByTimeAsync(15000);
    expect(request.cancelled).toBe(false);
    expect(state()).toBe('initializing');
    request.flush({ user: null });
    await done;
    expect(state()).toBe('ready');
    expect(TestBed.inject(AuthSessionStore).user()).toBeNull();
  });

  it('restores the user before initial navigation', async () => {
    const { request, done } = start();
    const user = {
      id: '123',
      email: 'user@example.test',
      fullName: 'Example',
      role: 'EMPLOYEE',
      avatarUrl: null,
    };
    request.flush({ user });
    await done;
    expect(TestBed.inject(AuthSessionStore).user()).toEqual(user);
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    await fixture.whenStable();
    expect(TestBed.inject(Router).url).toBe('/dashboard');
  });

  it('limits only production bootstrap and recovers from a timeout', async () => {
    const { request, done, state, http } = start(true);
    expect(request.request.timeout).toBe(10000);
    request.error(new ProgressEvent('timeout'));
    await done;
    expect(state()).toBe('error');
    TestBed.inject(HttpClient).get('/other').subscribe();
    const other = http.expectOne('/other');
    expect(other.request.timeout).toBeUndefined();
    other.flush({});
  });

  it.each(['network', 'server', 'malformed', 'missing', 'empty'])(
    'preserves the URL on %s failure',
    async (failure) => {
      const { request, state, done } = start();
      if (failure === 'network') request.error(new ProgressEvent('error'));
      else if (failure === 'server')
        request.flush(null, { status: 503, statusText: 'Unavailable' });
      else request.flush(failure === 'missing' ? {} : failure === 'empty' ? null : { user: {} });
      await done;
      expect(state()).toBe('error');
      const navigate = vi.spyOn(TestBed.inject(Router), 'initialNavigation');
      const fixture = TestBed.createComponent(App);
      fixture.detectChanges();
      const page: HTMLElement = fixture.nativeElement;
      expect(navigate).not.toHaveBeenCalled();
      expect(page.querySelector('router-outlet')).toBeNull();
      expect(page.querySelector('button')?.textContent).toBe('Reload');
    },
  );
});
