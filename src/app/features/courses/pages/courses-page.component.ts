import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComingSoonCardComponent } from '../../../shared/components/coming-soon-card.component';

@Component({
    selector: 'app-courses-page',
    standalone: true,
    imports: [ComingSoonCardComponent],
    template: `
        <app-coming-soon-card
            title="Khóa học"
            description="Quản lý khóa học và lộ trình học theo cấp độ, bám sát mục tiêu của từng học viên."
            [planned]="planned" />
    `,
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class CoursesPageComponent {
    protected readonly planned = [
        'Danh sách khóa học sắp xếp theo cấp độ',
        'Lộ trình học chia theo tuần, theo dõi tiến độ từng bài giảng',
        'Gắn bài tập và đề thi thử vào từng chương học'
    ];
}
