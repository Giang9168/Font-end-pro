import { Injectable, inject, signal } from '@angular/core';
import { HttpBackend, HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { catchError, map, Observable, of, tap } from 'rxjs';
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

    // withCredentials: true để trình duyệt nhận/gửi HttpOnly cookie chứa refresh token
    login(payload: LoginRequest): Observable<AuthSession> {
        return this.http
            .post<AuthResponse>(this.buildUrl(API_ENDPOINTS.auth.login), payload, { withCredentials: true })
            .pipe(
                map((response) => this.toSession(response)),
                tap((session) => this.persistSession(session))
            );
    }

    loginWithExternal(payload: ExternalLoginRequest): Observable<AuthSession> {
        return this.http
            .post<AuthResponse>(this.buildUrl(API_ENDPOINTS.auth.external), payload, { withCredentials: true })
            .pipe(
                map((response) => this.toSession(response)),
                tap((session) => this.persistSession(session))
            );
    }

    logout(allDevices = false): Observable<void> {
        if (!this.sessionSignal()) {
            this.clearSessionAndRedirect();
            return of(void 0);
        }

        // Refresh token backend tự lấy từ cookie — body chỉ còn cờ allDevices
        return this.http
            .post<void>(this.buildUrl(API_ENDPOINTS.auth.logout), { allDevices }, { withCredentials: true })
            .pipe(
                catchError(() => of(void 0)),
                tap(() => this.clearSessionAndRedirect())
            );
    }

    refreshToken(): Observable<AuthSession> {
        // Refresh token nằm trong HttpOnly cookie — trình duyệt tự đính kèm, JS không đọc được
        return this.rawHttp
            .post<AuthResponse>(this.buildUrl(API_ENDPOINTS.auth.refresh), {}, { withCredentials: true })
            .pipe(
                map((response) => this.toSession(response)),
                tap((session) => this.persistSession(session))
            );
    }

    getAccessToken(): string | null {
        return this.sessionSignal()?.token ?? null;
    }

    hasRefreshToken(): boolean {
        // Cookie HttpOnly không đọc được từ JS — đang có phiên là đủ điều kiện thử refresh
        return this.sessionSignal() !== null;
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
