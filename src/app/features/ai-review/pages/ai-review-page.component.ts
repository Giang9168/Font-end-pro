import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComingSoonCardComponent } from '../../../shared/components/coming-soon-card.component';

@Component({
    selector: 'app-ai-review-page',
    standalone: true,
    imports: [ComingSoonCardComponent],
    template: `
        <app-coming-soon-card
            title="AI chấm điểm & giải thích"
            description="AI chấm bài tự động, chỉ ra lỗi sai và giải thích chi tiết để bạn hiểu bản chất vấn đề."
            [planned]="planned" />
    `,
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class AiReviewPageComponent {
    protected readonly planned = [
        'AI chấm bài trắc nghiệm, tự luận và bài code',
        'Giải thích chi tiết từng lỗi sai kèm kiến thức liên quan',
        'Gợi ý cách cải thiện cho lần làm tiếp theo',
        'Tổng hợp các lỗi hay gặp theo từng chủ đề'
    ];
}
