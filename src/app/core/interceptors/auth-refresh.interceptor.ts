import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError } from 'rxjs';
import { AUTH_ROUTE_PATHS } from '../constants/auth.constants';
import { AuthService } from '../services/auth.service';
import { API_ENDPOINTS } from '../constants/api-endpoints';

const AUTH_PATHS = Object.values(API_ENDPOINTS.auth);

export const authRefreshInterceptor: HttpInterceptorFn = (req, next) => {
    const authService = inject(AuthService);
    const router = inject(Router);
    const isAuthRequest = AUTH_PATHS.some((path) => req.url.includes(path));

    return next(req).pipe(
        catchError((error: unknown) => {
            if (!(error instanceof HttpErrorResponse) || error.status !== 401 || isAuthRequest || !authService.hasRefreshToken()) {
                return throwError(() => error);
            }

            return authService.refreshToken().pipe(
                switchMap((session) => {
                    const retryReq = req.clone({
                        setHeaders: {
                            Authorization: `Bearer ${session.token}`
                        }
                    });
                    return next(retryReq);
                }),
                catchError((refreshError) => {
                    authService.clearSession();
                    router.navigateByUrl(AUTH_ROUTE_PATHS.login);
                    return throwError(() => refreshError);
                })
            );
        })
    );
};
