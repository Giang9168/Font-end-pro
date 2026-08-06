import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { AuthBrandPanelComponent } from '../components/auth-brand-panel.component';
import { GoogleSigninButtonComponent } from '../components/google-signin-button.component';

@Component({
    selector: 'app-login-page',
    standalone: true,
    imports: [ReactiveFormsModule, RouterLink, AuthBrandPanelComponent, GoogleSigninButtonComponent],
    templateUrl: './login-page.component.html',
    styleUrl: './auth-page.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class LoginPageComponent {
    private readonly fb = inject(FormBuilder);

    protected readonly isSubmitting = signal(false);
    protected readonly errorMessage = signal<string | null>(null);
    protected readonly showPassword = signal(false);

    protected readonly form = this.fb.nonNullable.group({
        emailOrUsername: ['', [Validators.required]],
        password: ['', [Validators.required, Validators.minLength(6)]]
    });

    constructor(
        private readonly authService: AuthService,
        private readonly router: Router
    ) {}

    protected togglePassword(): void {
        this.showPassword.update((value) => !value);
    }

    protected onGoogleCredential(token: string): void {
        if (this.isSubmitting()) {
            return;
        }

        this.isSubmitting.set(true);
        this.errorMessage.set(null);

        this.authService.loginWithExternal({ provider: 'GOOGLE', token }).subscribe({
            next: () => {
                this.router.navigateByUrl('/dashboard');
            },
            error: (err) => {
                const message =
                    typeof err?.error === 'string' && err.error.trim()
                        ? err.error
                        : 'Đăng nhập Google thất bại. Vui lòng thử lại.';
                this.errorMessage.set(message);
                this.isSubmitting.set(false);
            },
            complete: () => {
                this.isSubmitting.set(false);
            }
        });
    }

    protected onSubmit(): void {
        if (this.form.invalid || this.isSubmitting()) {
            this.form.markAllAsTouched();
            return;
        }

        this.isSubmitting.set(true);
        this.errorMessage.set(null);

        this.authService.login(this.form.getRawValue()).subscribe({
            next: () => {
                this.router.navigateByUrl('/dashboard');
            },
            error: () => {
                this.errorMessage.set('Đăng nhập thất bại. Vui lòng kiểm tra thông tin tài khoản.');
                this.isSubmitting.set(false);
            },
            complete: () => {
                this.isSubmitting.set(false);
            }
        });
    }
}
