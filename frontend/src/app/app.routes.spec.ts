import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { describe, expect, it } from 'vitest';
import { routes } from './app.routes';

describe('Workspace routes', () => {
  it.each(['/', '/dashboard'])('opens the dashboard inside the workspace from %s', async (url) => {
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    const harness = await RouterTestingHarness.create(url);
    const layout = harness.routeNativeElement;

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
