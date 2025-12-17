import { HttpEvent, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, Observable, throwError } from 'rxjs';
import { from, switchMap } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { Mutex } from 'async-mutex';

//mutex equivalente al implementado en next.js
const mutex = new Mutex();

//interceptor equivalente al basequerywithreauth de tanstack query

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // URLs que NO deben pasar por el interceptor
  const skipUrls = ['/v1/user/me', '/v1/auth/refresh', '/v1/auth/login'];

  if (skipUrls.some((url) => req.url.includes(url))) {
    return next(req);
  }

  return next(req).pipe(
    catchError((error) => {
      if (error.status === 401) {
        return from(handleUnauthorized(req, next, authService, router)).pipe(
          switchMap((result) => result)
        );
      }
      return throwError(() => error);
    })
  );
};

// maneja el 401, equivale al if en next.js

async function handleUnauthorized(
  req: any,
  next: any,
  authService: AuthService,
  router: Router
): Promise<Observable<HttpEvent<unknown>>> {
  await mutex.waitForUnlock();

  if (!mutex.isLocked()) {
    //const release de next
    const release = await mutex.acquire();

    try {
      //peticion que se hace en next a refresh en backend
      const refreshResult = await authService.refresh();
      if (refreshResult) {
        //reintenta pero no realiza mutaciones
        return next(req);
      } else {
        authService.logout();
        router.navigate(['']);
        window.location.href = '/';
        return throwError(() => new Error('Sesion expirada'));
      }
    } finally {
      //release de next
      release();
    }
  } else {
    await mutex.waitForUnlock();
    if (!authService.isAuth()) {
      return throwError(() => new Error('Sesion expirada'));
    }
    //aca reintenta una vez termina la peticion anterior

    return next(req);
  }
}
