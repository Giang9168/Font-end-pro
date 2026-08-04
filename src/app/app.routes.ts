import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';

export const routes: Routes = [
    {
        path: 'login',
        canActivate: [guestGuard],
        loadComponent: () => import('./features/auth/pages/login-page.component').then((m) => m.LoginPageComponent)
    },
    {
        path: 'register',
        canActivate: [guestGuard],
        loadComponent: () => import('./features/auth/pages/register-page.component').then((m) => m.RegisterPageComponent)
    },
    {
        path: '',
        canActivate: [authGuard],
        loadComponent: () => import('./layout/main-layout.component').then((m) => m.MainLayoutComponent),
        children: [
            {
                path: '',
                pathMatch: 'full',
                redirectTo: 'dashboard'
            },
            {
                path: 'dashboard',
                loadComponent: () =>
                    import('./features/dashboard/pages/dashboard-page.component').then((m) => m.DashboardPageComponent)
            },
            {
                path: 'courses',
                loadComponent: () =>
                    import('./features/courses/pages/courses-page.component').then((m) => m.CoursesPageComponent)
            },
            {
                path: 'practice',
                loadComponent: () =>
                    import('./features/practice/pages/practice-page.component').then((m) => m.PracticePageComponent)
            },
            {
                path: 'exams',
                loadComponent: () =>
                    import('./features/exams/pages/exams-page.component').then((m) => m.ExamsPageComponent)
            },
            {
                path: 'ai-review',
                loadComponent: () =>
                    import('./features/ai-review/pages/ai-review-page.component').then((m) => m.AiReviewPageComponent)
            },
            {
                path: 'results',
                loadComponent: () =>
                    import('./features/results/pages/results-page.component').then((m) => m.ResultsPageComponent)
            },
            {
                path: 'profile',
                loadComponent: () =>
                    import('./features/account/pages/profile-page.component').then((m) => m.ProfilePageComponent)
            },
            {
                path: 'settings',
                loadComponent: () =>
                    import('./features/account/pages/settings-page.component').then((m) => m.SettingsPageComponent)
            }
        ]
    },
    {
        path: '**',
        redirectTo: 'dashboard'
    }
];
