import type { Routes } from '@angular/router';
import { isAuthenticated } from './auth/auth.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  {
    path: 'login',
    loadComponent: () => import('./auth/login/login.component').then((m) => m.LoginComponent),
    title: 'Login',
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./auth/register/register.components').then((m) => m.RegisterComponent),
    title: 'Sign up',
  },
  {
    path: '',
    loadComponent: () =>
      import('./workspace-layout/workspace-layout').then((m) => m.WorkspaceLayout),
    canActivate: [isAuthenticated],
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./components/dashboard/dashboard').then((m) => m.Dashboard),
        title: 'Dashboard',
      },
    ],
  },
];
