import { HttpErrorResponse } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { AuthBrandPanelComponent } from '../components/auth-brand-panel.component';
import { GoogleSigninButtonComponent } from '../components/google-signin-button.component';

function passwordsMatch(group: AbstractControl): ValidationErrors | null {
    const password = group.get('password')?.value;
    const confirmPassword = group.get('confirmPassword')?.value;
    return password && confirmPassword && password !== confirmPassword ? { passwordMismatch: true } : null;
}

@Component({
    selector: 'app-register-page',
    standalone: true,
    imports: [ReactiveFormsModule, RouterLink, AuthBrandPanelComponent, GoogleSigninButtonComponent],
    templateUrl: './register-page.component.html',
    styleUrl: './auth-page.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class RegisterPageComponent {
    private readonly fb = inject(FormBuilder);

    protected readonly isSubmitting = signal(false);
    protected readonly errorMessage = signal<string | null>(null);
    protected readonly showPassword = signal(false);

    protected readonly form = this.fb.nonNullable.group(
        {
            userName: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
            email: ['', [Validators.email, Validators.maxLength(255)]],
            password: ['', [Validators.required, Validators.minLength(8)]],
            confirmPassword: ['', [Validators.required]]
        },
        { validators: passwordsMatch }
    );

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
            next: () => this.router.navigateByUrl('/dashboard'),
            error: (err: HttpErrorResponse) => {
                const message =
                    typeof err.error === 'string' && err.error.trim()
                        ? err.error
                        : 'Đăng ký bằng Google thất bại. Vui lòng thử lại.';
                this.errorMessage.set(message);
                this.isSubmitting.set(false);
            },
            complete: () => this.isSubmitting.set(false)
        });
    }

    protected onSubmit(): void {
        if (this.form.invalid || this.isSubmitting()) {
            this.form.markAllAsTouched();
            return;
        }

        this.isSubmitting.set(true);
        this.errorMessage.set(null);

        const { userName, email, password } = this.form.getRawValue();

        this.authService.register({ userName, password, email: email.trim() || null }).subscribe({
            next: () => this.loginAfterRegister(userName, password),
            error: (err: HttpErrorResponse) => {
                this.errorMessage.set(this.toErrorMessage(err));
                this.isSubmitting.set(false);
            }
        });
    }

    private loginAfterRegister(userName: string, password: string): void {
        this.authService.login({ emailOrUsername: userName, password }).subscribe({
            next: () => this.router.navigateByUrl('/dashboard'),
            error: () => this.router.navigateByUrl('/login')
        });
    }

    private toErrorMessage(err: HttpErrorResponse): string {
        if (err.status === 409) {
            return 'Tên đăng nhập đã tồn tại. Vui lòng chọn tên khác.';
        }
        if (typeof err.error === 'string' && err.error.trim()) {
            return err.error;
        }
        return 'Đăng ký thất bại. Vui lòng thử lại sau.';
    }
}
