export const API_ENDPOINTS = {
    auth: {
        register: '/api/auth/register',
        login: '/api/auth/login',
        external: '/api/auth/external',
        refresh: '/api/auth/refresh',
        logout: '/api/auth/logout'
    },
    practice: {
        topics: '/api/practice/topics',
        suggestPatterns: '/api/practice/suggest-patterns',
        generate: '/api/practice/generate',
        gradeSentence: '/api/practice/grade-sentence',
        gradeOverall: '/api/practice/grade-overall',
        history: '/api/practice/history'
    }
} as const;
