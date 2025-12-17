import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '../services/auth.service';

//este guard sustituye al componente RequireAuth de next.js

export const authGuard: CanActivateFn = async (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const response = await authService.checkAuth();
  // console.log(response);
  if (!response) {
    return router.createUrlTree([''], {
      queryParams: { returnUrl: state.url },
    });
    // return false;
  }

  //mismo enfoque, esto en teoria es el <>{children}</>
  return true;
};
