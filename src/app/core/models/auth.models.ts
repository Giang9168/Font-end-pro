export interface LoginRequest {
    emailOrUsername: string;
    password: string;
}

export interface ExternalLoginRequest {
    provider: 'GOOGLE';
    token: string;
}

export interface RegisterRequest {
    userName: string;
    password: string;
    email?: string | null;
}

export interface RegisterResponse {
    userId: string;
    userName: string;
    email?: string | null;
    roleId: string;
    roleCode: string;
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
