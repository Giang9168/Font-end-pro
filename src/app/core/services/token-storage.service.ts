import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { AuthSession } from '../models/auth.models';

@Injectable({ providedIn: 'root' })
export class TokenStorageService {
    private static readonly SESSION_KEY = 'auth_session';

    constructor(@Inject(PLATFORM_ID) private readonly platformId: object) { }

    getSession(): AuthSession | null {
        if (!isPlatformBrowser(this.platformId)) {
            return null;
        }

        const rawValue = localStorage.getItem(TokenStorageService.SESSION_KEY);
        if (!rawValue) {
            return null;
        }

        try {
            return JSON.parse(rawValue) as AuthSession;
        } catch {
            this.clearSession();
            return null;
        }
    }

    setSession(session: AuthSession): void {
        if (!isPlatformBrowser(this.platformId)) {
            return;
        }

        localStorage.setItem(TokenStorageService.SESSION_KEY, JSON.stringify(session));
    }

    clearSession(): void {
        if (!isPlatformBrowser(this.platformId)) {
            return;
        }

        localStorage.removeItem(TokenStorageService.SESSION_KEY);
    }
}
