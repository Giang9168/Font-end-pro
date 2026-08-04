import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComingSoonCardComponent } from '../../../shared/components/coming-soon-card.component';

@Component({
    selector: 'app-practice-page',
    standalone: true,
    imports: [ComingSoonCardComponent],
    template: `
        <app-coming-soon-card
            title="Luyện tập"
            description="Ngân hàng bài tập theo chủ đề và độ khó — trái tim của hệ thống thực hành."
            [planned]="planned" />
    `,
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class PracticePageComponent {
    protected readonly planned = [
        'Ngân hàng bài tập phân loại theo chủ đề và độ khó',
        'Chế độ luyện tập có gợi ý từng bước khi bí',
        'Đề xuất bài tương tự để luyện tiếp sau mỗi lần làm sai',
        'Nộp bài và nhận kết quả chấm từ AI ngay lập tức'
    ];
}
