import { Home } from './home';
import type { Routes } from '@angular/router';

/** Page components render inside the outlet in the root shell. */
export const routes: Routes = [{ path: '', pathMatch: 'full', component: Home }];
