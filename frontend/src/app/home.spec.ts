import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { Home } from './home';

describe('Home', () => {
  it('renders the starter heading', () => {
    TestBed.configureTestingModule({ imports: [Home] });
    const fixture = TestBed.createComponent(Home);
    fixture.detectChanges();

    const page = fixture.nativeElement as HTMLElement;
    expect(page.querySelector('h1')?.textContent).toBe('Angular Spring Starter');
  });
});
