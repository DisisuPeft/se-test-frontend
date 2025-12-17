import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/auth/pages/login/login').then((m) => m.Login),
  },

  {
    path: 'dashboard',
    loadComponent: () =>
      import('./features/dashboard/pages/dashboard/dashboard').then((m) => m.Dashboard),
    canActivate: [authGuard],
  },

  {
    path: 'loading',
    loadComponent: () =>
      import('./components/common/loading-component/loading/loading').then((m) => m.Loading),
  },

  //redireccion
  {
    path: '**',
    redirectTo: '',
  },
];
