import { isPlatformBrowser } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, PLATFORM_ID, inject, signal } from '@angular/core';

interface LearningCarouselSlide {
    image: string;
    title: string;
    description: string;
}

@Component({
    selector: 'app-auth-brand-panel',
    standalone: true,
    templateUrl: './auth-brand-panel.component.html',
    styleUrl: './auth-brand-panel.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class AuthBrandPanelComponent {
    private readonly platformId = inject(PLATFORM_ID);
    private readonly destroyRef = inject(DestroyRef);
    private slideIntervalId: ReturnType<typeof setInterval> | null = null;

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
        },
        {
            image: '/images/learning-path.svg',
            title: 'Lộ trình rõ ràng',
            description: 'Khóa học sắp xếp theo cấp độ, theo dõi tiến độ theo tuần.'
        },
        {
            image: '/images/smart-review.svg',
            title: 'Ôn tập thông minh',
            description: 'Hệ thống nhắc bài theo mức độ ưu tiên và năng lực của bạn.'
        },
        {
            image: '/images/mentor-connect.svg',
            title: 'Mentor đồng hành',
            description: 'Trao đổi trực tiếp và nhận phản hồi cho từng bài nộp.'
        }
    ];

    constructor() {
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
}
