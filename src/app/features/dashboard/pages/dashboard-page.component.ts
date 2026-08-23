import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { PracticeService } from '../../../core/services/practice.service';
import { PracticeSessionRecord } from '../../../core/models/practice.models';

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

@Component({
    selector: 'app-dashboard-page',
    standalone: true,
    imports: [RouterLink, DatePipe],
    templateUrl: './dashboard-page.component.html',
    styleUrl: './dashboard-page.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardPageComponent implements OnInit {
    private readonly authService = inject(AuthService);
    private readonly practiceService = inject(PracticeService);

    protected readonly session = this.authService.session;

    // Số liệu thật từ lịch sử luyện tập trong DB
    private readonly history = signal<PracticeSessionRecord[]>([]);

    ngOnInit(): void {
        this.practiceService.getHistory().subscribe({
            next: (sessions) => this.history.set(sessions),
            error: () => { /* backend chưa chạy thì dashboard hiện số 0, không cần báo lỗi ồn ào */ }
        });
    }

    protected readonly stats = computed<StatCard[]>(() => {
        const sessions = this.history();
        const count = sessions.length;
        const avg = count > 0
            ? sessions.reduce((sum, s) => sum + s.overallScore, 0) / count
            : 0;
        const sentences = sessions.reduce((sum, s) => sum + s.gradedCount, 0);
        const totalSec = sessions.reduce((sum, s) => sum + s.durationSec, 0);

        return [
            {
                label: 'Bài đã luyện',
                value: `${count}`,
                hint: count > 0 ? 'Tự động lưu sau mỗi bài' : 'Chưa có bài nào — bắt đầu thôi!',
                tone: 'blue'
            },
            {
                label: 'Điểm trung bình',
                value: count > 0 ? avg.toFixed(1) : '—',
                hint: count > 0 ? 'Trên thang điểm 10' : 'Làm bài đầu tiên để có điểm',
                tone: 'green'
            },
            {
                label: 'Câu đã dịch',
                value: `${sentences}`,
                hint: 'Tổng số câu AI đã chấm',
                tone: 'purple'
            },
            {
                label: 'Thời gian luyện',
                value: this.formatDuration(totalSec),
                hint: 'Tổng thời gian làm bài',
                tone: 'orange'
            }
        ];
    });

    protected readonly recentSessions = computed(() => this.history().slice(0, 4));

    /** Chủ đề có điểm trung bình thấp nhất — gợi ý luyện thêm. */
    protected readonly weakestTopic = computed<string | null>(() => {
        const sessions = this.history();
        if (sessions.length === 0) return null;

        const byTopic = new Map<string, { sum: number; count: number }>();
        for (const s of sessions) {
            const entry = byTopic.get(s.topic) ?? { sum: 0, count: 0 };
            entry.sum += s.overallScore;
            entry.count += 1;
            byTopic.set(s.topic, entry);
        }

        let weakest: string | null = null;
        let weakestAvg = Number.POSITIVE_INFINITY;
        for (const [topic, { sum, count }] of byTopic) {
            const topicAvg = sum / count;
            if (topicAvg < weakestAvg) {
                weakestAvg = topicAvg;
                weakest = topic;
            }
        }
        return weakest;
    });

    protected readonly quickActions: QuickAction[] = [
        {
            title: 'Luyện bài mới',
            description: 'AI soạn bài dịch theo chủ đề bạn chọn.',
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
            title: 'Xem kết quả học tập',
            description: 'Lịch sử các bài đã luyện, xem lại và luyện lại.',
            route: '/results',
            tone: 'green'
        }
    ];

    protected scoreClass(score: number): string {
        if (score >= 8) return 'score-good';
        if (score >= 5) return 'score-mid';
        return 'score-low';
    }

    private formatDuration(totalSec: number): string {
        if (totalSec < 60) return `${totalSec}s`;
        const hours = Math.floor(totalSec / 3600);
        const minutes = Math.floor((totalSec % 3600) / 60);
        return hours > 0 ? `${hours}h${minutes}p` : `${minutes} phút`;
    }
}
