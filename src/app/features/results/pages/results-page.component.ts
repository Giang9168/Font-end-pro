import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComingSoonCardComponent } from '../../../shared/components/coming-soon-card.component';

@Component({
    selector: 'app-results-page',
    standalone: true,
    imports: [ComingSoonCardComponent],
    template: `
        <app-coming-soon-card
            title="Kết quả học tập"
            description="Toàn bộ lịch sử luyện tập và thi thử, kèm phân tích điểm mạnh yếu theo chủ đề."
            [planned]="planned" />
    `,
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ResultsPageComponent {
    protected readonly planned = [
        'Biểu đồ tiến bộ theo thời gian',
        'Phân tích điểm mạnh, điểm yếu theo từng chủ đề',
        'Lịch sử đầy đủ các bài luyện tập và bài thi',
        'Xuất báo cáo kết quả học tập'
    ];
}
