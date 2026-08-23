import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { PracticeService } from '../../../core/services/practice.service';
import { PracticeSessionRecord } from '../../../core/models/practice.models';

@Component({
    selector: 'app-results-page',
    standalone: true,
    imports: [DatePipe, RouterLink],
    templateUrl: './results-page.component.html',
    styleUrl: './results-page.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ResultsPageComponent implements OnInit {
    private readonly practiceService = inject(PracticeService);
    private readonly router = inject(Router);

    protected readonly loading = signal(true);
    protected readonly errorMessage = signal<string | null>(null);
    protected readonly sessions = signal<PracticeSessionRecord[]>([]);

    /** Id phiên đang mở phần xem lại chi tiết. */
    protected readonly expandedId = signal<string | null>(null);

    ngOnInit(): void {
        this.practiceService.getHistory().subscribe({
            next: (sessions) => {
                this.sessions.set(sessions);
                this.loading.set(false);
            },
            error: () => {
                this.errorMessage.set('Không tải được lịch sử. Kiểm tra backend đang chạy.');
                this.loading.set(false);
            }
        });
    }

    protected toggleDetail(id: string): void {
        this.expandedId.update((current) => (current === id ? null : id));
    }

    /** Mở lại đúng bài cũ bên trang Luyện tập — không tốn lượt AI sinh bài. */
    protected retry(record: PracticeSessionRecord): void {
        this.practiceService.pendingRetry.set({
            title: record.title,
            topic: record.topic,
            format: record.format,
            focusPattern: null,
            sentences: record.items.map((item) => ({
                index: item.index,
                speaker: item.speaker,
                vietnamese: item.vietnamese
            }))
        });
        this.router.navigateByUrl('/practice');
    }

    protected scoreClass(score: number): string {
        if (score >= 8) return 'score-good';
        if (score >= 5) return 'score-mid';
        return 'score-low';
    }

    protected durationLabel(sec: number): string {
        const mm = Math.floor(sec / 60);
        const ss = sec % 60;
        return `${mm}p${ss.toString().padStart(2, '0')}`;
    }
}
