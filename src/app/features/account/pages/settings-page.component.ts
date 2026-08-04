import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComingSoonCardComponent } from '../../../shared/components/coming-soon-card.component';

@Component({
    selector: 'app-settings-page',
    standalone: true,
    imports: [ComingSoonCardComponent],
    template: `
        <app-coming-soon-card
            title="Cài đặt"
            description="Tùy chỉnh trải nghiệm học tập theo thói quen của bạn."
            [planned]="planned" />
    `,
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class SettingsPageComponent {
    protected readonly planned = [
        'Chế độ giao diện sáng / tối',
        'Cài đặt thông báo nhắc lịch học',
        'Tùy chọn ngôn ngữ hiển thị'
    ];
}
