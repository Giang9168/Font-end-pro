import { isPlatformBrowser } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, PLATFORM_ID, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

interface LearningCarouselSlide {
    image: string;
    title: string;
    description: string;
}

@Component({
    selector: 'app-login-page',
    standalone: true,
    imports: [ReactiveFormsModule],
    templateUrl: './login-page.component.html',
    styleUrl: './login-page.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class LoginPageComponent {
    private readonly fb = inject(FormBuilder);
    private readonly platformId = inject(PLATFORM_ID);
    private readonly destroyRef = inject(DestroyRef);
    private slideIntervalId: ReturnType<typeof setInterval> | null = null;

    protected readonly isSubmitting = signal(false);
    protected readonly errorMessage = signal<string | null>(null);
    protected readonly activeSlideIndex = signal(0);

    protected readonly carouselSlides: LearningCarouselSlide[] = [
        {
            image: '/images/practice-lab.svg',
            title: 'Luyện bài tập theo chủ đề',
            description: 'Tập bài theo từng dạng đề và nhận gợi ý bài tương tự để luyện tiếp.'
        },
        {
            image: '/images/mock-exam.svg',
            title: 'Thi thử giống đề thật',
            description: 'Làm đề theo khung giờ như thi thật, báo cáo chi tiết kết quả ngay sau bài nộp.'
        },
        {
            image: '/images/ai-feedback.svg',
            title: 'AI chấm điểm và giải thích',
            description: 'Hệ thống AI phân tích đáp án, chỉ ra lỗi sai và đề xuất cách học hiệu quả hơn.'
        }
    ];

    protected readonly form = this.fb.nonNullable.group({
        emailOrUsername: ['', [Validators.required]],
        password: ['', [Validators.required, Validators.minLength(6)]]
    });

    constructor(
        private readonly authService: AuthService,
        private readonly router: Router
    ) {
        if (isPlatformBrowser(this.platformId)) {
            this.slideIntervalId = setInterval(() => {
                this.nextSlide();
            }, 4500);

            this.destroyRef.onDestroy(() => {
                if (this.slideIntervalId) {
                    clearInterval(this.slideIntervalId);
                    this.slideIntervalId = null;
                }
            });
        }
    }

    protected goToSlide(index: number): void {
        this.activeSlideIndex.set(index);
    }

    protected nextSlide(): void {
        const nextIndex = (this.activeSlideIndex() + 1) % this.carouselSlides.length;
        this.activeSlideIndex.set(nextIndex);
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
