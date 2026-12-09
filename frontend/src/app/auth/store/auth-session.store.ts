import { computed } from '@angular/core';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';
import type { AuthenticatedUser } from '../auth-api.service';

export const AuthSessionStore = signalStore(
  { providedIn: 'root' },
  withState<{ user: AuthenticatedUser | null }>({ user: null }),
  withComputed(({ user }) => ({
    isAuthenticated: computed(() => user() !== null),
  })),
  withMethods((store) => ({
    setUser(user: AuthenticatedUser | null): void {
      patchState(store, { user });
    },
  })),
);
