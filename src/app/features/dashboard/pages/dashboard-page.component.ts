import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

type ActivityType = 'practice' | 'exam' | 'ai';

interface StatCard {
    label: string;
    value: string;
    hint: string;
    tone: 'blue' | 'purple' | 'green' | 'orange';
}

interface QuickAction {
    title: string;
    description: string;
    route: string;
    tone: 'blue' | 'purple' | 'green';
}

interface ActivityItem {
    type: ActivityType;
    title: string;
    time: string;
    score: string;
}

// Số liệu minh họa — thay bằng dữ liệu API khi backend có endpoint thống kê
@Component({
    selector: 'app-dashboard-page',
    standalone: true,
    imports: [RouterLink],
    templateUrl: './dashboard-page.component.html',
    styleUrl: './dashboard-page.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardPageComponent {
    private readonly authService = inject(AuthService);

    protected readonly session = this.authService.session;

    protected readonly stats: StatCard[] = [
        { label: 'Bài tập đã luyện', value: '128', hint: '+12 trong tuần này', tone: 'blue' },
        { label: 'Đề thi thử đã làm', value: '8', hint: '+2 trong tuần này', tone: 'purple' },
        { label: 'Điểm trung bình', value: '8.2', hint: '+0.4 so với tháng trước', tone: 'green' },
        { label: 'Chuỗi ngày học', value: '5 ngày', hint: 'Kỷ lục: 12 ngày', tone: 'orange' }
    ];

    protected readonly quickActions: QuickAction[] = [
        {
            title: 'Luyện bài mới',
            description: 'Tiếp tục luyện theo chủ đề bạn đang theo đuổi.',
            route: '/practice',
            tone: 'blue'
        },
        {
            title: 'Làm đề thi thử',
            description: 'Thi thử theo khung giờ và cấu trúc như đề thật.',
            route: '/exams',
            tone: 'purple'
        },
        {
            title: 'Xem giải thích AI',
            description: 'Đọc lại phần AI chấm điểm và giải thích lỗi sai.',
            route: '/ai-review',
            tone: 'green'
        }
    ];

    protected readonly activities: ActivityItem[] = [
        { type: 'practice', title: 'Hoàn thành 10 câu Đại số tuyến tính', time: '2 giờ trước', score: '8/10' },
        { type: 'exam', title: 'Thi thử giữa kỳ Toán cao cấp', time: 'Hôm qua', score: '7.5' },
        { type: 'ai', title: 'AI đã chấm và giải thích bài Xác suất', time: 'Hôm qua', score: '9/10' },
        { type: 'practice', title: 'Luyện đề Cấu trúc dữ liệu — cây nhị phân', time: '3 ngày trước', score: '6/10' }
    ];
}
