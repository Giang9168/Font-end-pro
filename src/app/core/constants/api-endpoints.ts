export const API_ENDPOINTS = {
    auth: {
        register: '/api/auth/register',
        login: '/api/auth/login',
        external: '/api/auth/external',
        refresh: '/api/auth/refresh',
        logout: '/api/auth/logout'
    }
} as const;
