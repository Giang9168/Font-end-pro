import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComingSoonCardComponent } from '../../../shared/components/coming-soon-card.component';

@Component({
    selector: 'app-exams-page',
    standalone: true,
    imports: [ComingSoonCardComponent],
    template: `
        <app-coming-soon-card
            title="Thi thử"
            description="Mô phỏng kỳ thi thật: có khung giờ, giới hạn thời gian và báo cáo kết quả chi tiết."
            [planned]="planned" />
    `,
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ExamsPageComponent {
    protected readonly planned = [
        'Thi thử theo khung giờ như thi thật',
        'Trộn đề và giới hạn thời gian cho từng phần',
        'Báo cáo kết quả chi tiết ngay sau khi nộp bài',
        'Bảng xếp hạng theo từng kỳ thi'
    ];
}
