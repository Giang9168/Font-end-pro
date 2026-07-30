export interface LoginRequest {
    emailOrUsername: string;
    password: string;
}

export interface AuthResponse {
    userId: string;
    username: string;
    email?: string | null;
    role: string;
    token: string;
    refreshToken: string;
    expiresAt: string;
}

export interface AuthSession {
    userId: string;
    username: string;
    email?: string | null;
    role: string;
    token: string;
    refreshToken: string;
    expiresAt: string;
}
