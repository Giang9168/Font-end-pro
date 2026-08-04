import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ComingSoonCardComponent } from '../../../shared/components/coming-soon-card.component';

@Component({
    selector: 'app-profile-page',
    standalone: true,
    imports: [ComingSoonCardComponent],
    template: `
        <app-coming-soon-card
            title="Hồ sơ cá nhân"
            description="Thông tin tài khoản, mục tiêu học tập và quản lý phiên đăng nhập."
            [planned]="planned" />
    `,
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ProfilePageComponent {
    protected readonly planned = [
        'Cập nhật thông tin cá nhân và mục tiêu học tập',
        'Đổi mật khẩu và bảo mật tài khoản',
        'Quản lý phiên đăng nhập trên các thiết bị'
    ];
}
