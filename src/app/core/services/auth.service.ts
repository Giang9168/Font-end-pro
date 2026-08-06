import { Injectable, inject, signal } from '@angular/core';
import { HttpBackend, HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { catchError, map, Observable, of, tap, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { API_ENDPOINTS } from '../constants/api-endpoints';
import { AUTH_ROUTE_PATHS } from '../constants/auth.constants';
import { AuthResponse, AuthSession, ExternalLoginRequest, LoginRequest, RegisterRequest, RegisterResponse } from '../models/auth.models';
import { TokenStorageService } from './token-storage.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
    private readonly http = inject(HttpClient);
    private readonly httpBackend = inject(HttpBackend);
    private readonly tokenStorage = inject(TokenStorageService);
    private readonly router = inject(Router);

    private readonly rawHttp = new HttpClient(this.httpBackend);
    private readonly sessionSignal = signal<AuthSession | null>(this.tokenStorage.getSession());

    readonly session = this.sessionSignal.asReadonly();

    register(payload: RegisterRequest): Observable<RegisterResponse> {
        return this.http.post<RegisterResponse>(this.buildUrl(API_ENDPOINTS.auth.register), payload);
    }

    login(payload: LoginRequest): Observable<AuthSession> {
        return this.http.post<AuthResponse>(this.buildUrl(API_ENDPOINTS.auth.login), payload).pipe(
            map((response) => this.toSession(response)),
            tap((session) => this.persistSession(session))
        );
    }

    loginWithExternal(payload: ExternalLoginRequest): Observable<AuthSession> {
        return this.http.post<AuthResponse>(this.buildUrl(API_ENDPOINTS.auth.external), payload).pipe(
            map((response) => this.toSession(response)),
            tap((session) => this.persistSession(session))
        );
    }

    logout(allDevices = false): Observable<void> {
        const refreshToken = this.sessionSignal()?.refreshToken;
        if (!refreshToken) {
            this.clearSessionAndRedirect();
            return of(void 0);
        }

        return this.http
            .post<void>(this.buildUrl(API_ENDPOINTS.auth.logout), {
                refreshToken,
                allDevices
            })
            .pipe(
                catchError(() => of(void 0)),
                tap(() => this.clearSessionAndRedirect())
            );
    }

    refreshToken(): Observable<AuthSession> {
        const refreshToken = this.sessionSignal()?.refreshToken;
        if (!refreshToken) {
            return throwError(() => new Error('No refresh token available'));
        }

        return this.rawHttp
            .post<AuthResponse>(this.buildUrl(API_ENDPOINTS.auth.refresh), { refreshToken })
            .pipe(
                map((response) => this.toSession(response)),
                tap((session) => this.persistSession(session))
            );
    }

    getAccessToken(): string | null {
        return this.sessionSignal()?.token ?? null;
    }

    hasRefreshToken(): boolean {
        return Boolean(this.sessionSignal()?.refreshToken);
    }

    isAuthenticated(): boolean {
        const session = this.sessionSignal();
        if (!session) {
            return false;
        }

        return !this.isExpired(session.expiresAt);
    }

    clearSession(): void {
        this.sessionSignal.set(null);
        this.tokenStorage.clearSession();
    }

    private persistSession(session: AuthSession): void {
        this.sessionSignal.set(session);
        this.tokenStorage.setSession(session);
    }

    private clearSessionAndRedirect(): void {
        this.clearSession();
        this.router.navigateByUrl(AUTH_ROUTE_PATHS.login);
    }

    private toSession(response: AuthResponse): AuthSession {
        return {
            userId: response.userId,
            username: response.username,
            email: response.email ?? null,
            role: response.role,
            token: response.token,
            refreshToken: response.refreshToken,
            expiresAt: response.expiresAt
        };
    }

    private isExpired(expiresAtIso: string): boolean {
        return Date.now() >= new Date(expiresAtIso).getTime();
    }

    private buildUrl(path: string): string {
        return `${environment.apiBaseUrl}${path}`;
    }
}
