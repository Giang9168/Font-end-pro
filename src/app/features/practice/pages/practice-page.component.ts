import { isPlatformBrowser } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import {
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    OnInit,
    PLATFORM_ID,
    computed,
    inject,
    signal
} from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { PracticeService } from '../../../core/services/practice.service';
import {
    GradedItem,
    OverallGrade,
    PracticeExercise,
    PracticeFormat,
    SentenceAttempt,
    SentencePattern
} from '../../../core/models/practice.models';

type Step = 'setup' | 'generating' | 'practice' | 'summarizing' | 'summary';

@Component({
    selector: 'app-practice-page',
    standalone: true,
    imports: [ReactiveFormsModule],
    templateUrl: './practice-page.component.html',
    styleUrl: './practice-page.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class PracticePageComponent implements OnInit {
    private readonly practiceService = inject(PracticeService);
    private readonly platformId = inject(PLATFORM_ID);
    private readonly destroyRef = inject(DestroyRef);

    protected readonly step = signal<Step>('setup');
    protected readonly errorMessage = signal<string | null>(null);

    // Bước 1 — cấu hình bài
    protected readonly topics = signal<string[]>([]);
    protected readonly selectedTopic = signal<string | null>(null);
    protected readonly format = signal<PracticeFormat>('DIALOGUE');
    protected readonly sentenceCount = signal(6);
    protected readonly countOptions = [4, 6, 8, 10];

    // Mẫu câu trọng tâm (tùy chọn): null = chưa bấm gợi ý
    protected readonly patterns = signal<SentencePattern[] | null>(null);
    protected readonly patternsLoading = signal(false);
    protected readonly selectedPattern = signal<string | null>(null);

    // Bước 2 — phiên luyện (trạng thái chỉ sống ở frontend)
    protected readonly exercise = signal<PracticeExercise | null>(null);
    protected readonly attempts = signal<SentenceAttempt[]>([]);
    protected readonly currentIndex = signal(0);
    protected readonly grading = signal(false);
    protected readonly answerControl = new FormControl('', { nonNullable: true, validators: [Validators.required] });

    // Đồng hồ đếm thời gian làm bài
    protected readonly elapsedSec = signal(0);
    private timerId: ReturnType<typeof setInterval> | null = null;

    // Bước 3 — tổng kết
    protected readonly overall = signal<OverallGrade | null>(null);
    protected readonly savedToHistory = signal(false);

    protected readonly current = computed<SentenceAttempt | null>(
        () => this.attempts()[this.currentIndex()] ?? null);

    /** Câu hiện tại đã xử lý xong (đã chấm hoặc bỏ qua) — chờ chuyển câu. */
    protected readonly currentDone = computed(() => {
        const attempt = this.current();
        return attempt !== null && (attempt.grade !== null || attempt.skipped);
    });

    protected readonly gradedCount = computed(
        () => this.attempts().filter((a) => a.grade !== null || a.skipped).length);

    protected readonly isLastSentence = computed(
        () => this.currentIndex() === this.attempts().length - 1);

    protected readonly elapsedLabel = computed(() => {
        const total = this.elapsedSec();
        const mm = Math.floor(total / 60).toString().padStart(2, '0');
        const ss = (total % 60).toString().padStart(2, '0');
        return `${mm}:${ss}`;
    });

    ngOnInit(): void {
        this.practiceService.getTopics().subscribe({
            next: (topics) => this.topics.set(topics),
            error: () => this.errorMessage.set('Không tải được danh sách chủ đề. Kiểm tra backend đang chạy.')
        });

        this.destroyRef.onDestroy(() => this.stopTimer());

        // Đến từ nút "Luyện lại" ở trang Kết quả: có bài sẵn, bỏ qua bước sinh bài
        const retry = this.practiceService.pendingRetry();
        if (retry) {
            this.practiceService.pendingRetry.set(null);
            this.selectedTopic.set(retry.topic);
            this.format.set(retry.format);
            this.exercise.set(retry);
            this.attempts.set(retry.sentences.map((sentence) => ({
                sentence,
                english: '',
                grade: null,
                skipped: false
            })));
            this.currentIndex.set(0);
            this.answerControl.reset('');
            this.step.set('practice');
            this.startTimer();
        }
    }

    // ── Bước 1: tạo bài ─────────────────────────────────────────────────

    protected selectTopic(topic: string): void {
        this.selectedTopic.set(topic);
        // Mẫu câu gắn với chủ đề — đổi chủ đề thì gợi ý cũ hết giá trị
        this.patterns.set(null);
        this.selectedPattern.set(null);
        this.errorMessage.set(null);
    }

    protected loadPatterns(): void {
        const topic = this.selectedTopic();
        if (!topic || this.patternsLoading()) return;

        this.errorMessage.set(null);
        this.patternsLoading.set(true);

        this.practiceService.suggestPatterns(topic).subscribe({
            next: (patterns) => {
                this.patterns.set(patterns);
                this.patternsLoading.set(false);
            },
            error: (err) => {
                this.errorMessage.set(this.toMessage(err, 'Không gợi ý được mẫu câu.'));
                this.patternsLoading.set(false);
            }
        });
    }

    protected togglePattern(pattern: SentencePattern): void {
        this.selectedPattern.update((current) =>
            current === pattern.pattern ? null : pattern.pattern);
    }

    protected startPractice(focusPattern = this.selectedPattern()): void {
        const topic = this.selectedTopic();
        if (!topic) {
            this.errorMessage.set('Hãy chọn một chủ đề trước.');
            return;
        }

        this.errorMessage.set(null);
        this.stopTimer();
        this.step.set('generating');

        this.practiceService.generate(topic, this.format(), this.sentenceCount(), focusPattern).subscribe({
            next: (exercise) => {
                this.exercise.set(exercise);
                this.attempts.set(exercise.sentences.map((sentence) => ({
                    sentence,
                    english: '',
                    grade: null,
                    skipped: false
                })));
                this.currentIndex.set(0);
                this.answerControl.reset('');
                this.step.set('practice');
                this.startTimer();
            },
            error: (err) => {
                this.errorMessage.set(this.toMessage(err, 'Không tạo được bài luyện.'));
                this.step.set('setup');
            }
        });
    }

    /** Tạo một bài mới chỉ để luyện cấu trúc AI vừa gợi ý khi chấm câu. */
    protected startPracticeWithPattern(pattern: string): void {
        this.selectedPattern.set(pattern);
        this.startPractice(pattern);
    }

    // ── Bước 2: dịch từng câu ───────────────────────────────────────────

    protected checkCurrent(): void {
        const attempt = this.current();
        const exercise = this.exercise();
        const english = this.answerControl.value.trim();

        // Cho phép chấm lại thoải mái: chỉ chặn khi đang chờ AI hoặc câu đã bỏ qua
        if (!attempt || !exercise || this.grading() || attempt.skipped) return;
        if (!english) {
            this.errorMessage.set('Bạn chưa nhập câu dịch.');
            return;
        }

        this.errorMessage.set(null);
        this.grading.set(true);

        // Chốt index tại thời điểm gửi — kết quả về đúng câu này kể cả khi user đã nhảy sang câu khác
        const index = this.currentIndex();

        this.practiceService.gradeSentence(exercise.topic, attempt.sentence.vietnamese, english).subscribe({
            next: (grade) => {
                this.attempts.update((list) => list.map((a, i) =>
                    i === index ? { ...a, english, grade } : a));
                this.grading.set(false);
            },
            error: (err) => {
                this.errorMessage.set(this.toMessage(err, 'Không chấm được câu này.'));
                this.grading.set(false);
            }
        });
    }

    /** Bấm vào một câu trong kịch bản để quay lại/nhảy tới câu đó. Câu đã bỏ qua sẽ mở lại cho làm. */
    protected goToSentence(index: number): void {
        if (this.grading() || index === this.currentIndex()) return;

        this.attempts.update((list) => list.map((a, i) =>
            i === index && a.skipped ? { ...a, skipped: false } : a));

        this.currentIndex.set(index);
        this.answerControl.setValue(this.attempts()[index]?.english ?? '');
        this.errorMessage.set(null);
    }

    protected skipCurrent(): void {
        if (this.grading() || this.currentDone()) return;
        this.attempts.update((list) => list.map((a, i) =>
            i === this.currentIndex() ? { ...a, skipped: true } : a));
        this.nextSentence();
    }

    protected nextSentence(): void {
        if (this.isLastSentence()) {
            this.finish();
            return;
        }
        this.currentIndex.update((i) => i + 1);
        // Câu tiếp theo có thể đã làm rồi (do quay lại câu cũ) — nạp lại bản dịch cũ nếu có
        this.answerControl.setValue(this.current()?.english ?? '');
        this.errorMessage.set(null);
    }

    protected onEnter(event: Event): void {
        event.preventDefault();
        // Enter luôn là chấm/chấm lại — chuyển câu phải bấm nút, tránh nhảy nhầm
        this.checkCurrent();
    }

    // ── Bước 3: tổng kết ────────────────────────────────────────────────

    private finish(): void {
        const exercise = this.exercise();
        if (!exercise) return;

        this.stopTimer();

        const items: GradedItem[] = this.attempts()
            .filter((a) => a.grade !== null)
            .map((a) => ({
                vietnamese: a.sentence.vietnamese,
                userEnglish: a.english,
                score: a.grade!.score
            }));

        // Bỏ qua hết thì không có gì để nhờ AI tổng kết
        if (items.length === 0) {
            this.overall.set({
                overallScore: 0,
                summary: 'Bạn đã bỏ qua toàn bộ các câu nên chưa có gì để tổng kết.',
                strengths: [],
                weaknesses: [],
                advice: 'Hãy làm bài mới và thử dịch ít nhất một câu nhé!'
            });
            this.step.set('summary');
            return;
        }

        this.errorMessage.set(null);
        this.step.set('summarizing');

        this.practiceService.gradeOverall(exercise.topic, items).subscribe({
            next: (overall) => {
                this.overall.set(overall);
                this.step.set('summary');
                this.saveToHistory(overall);
            },
            error: (err) => {
                this.errorMessage.set(this.toMessage(err, 'Không tổng kết được bài.'));
                this.step.set('practice');
            }
        });
    }

    /** Lưu ngầm vào lịch sử — lỗi chỉ ghi console, không làm phiền màn tổng kết. */
    private saveToHistory(overall: OverallGrade): void {
        const exercise = this.exercise();
        if (!exercise) return;

        this.savedToHistory.set(false);
        this.practiceService.saveSession({
            topic: exercise.topic,
            format: exercise.format,
            title: exercise.title,
            overallScore: overall.overallScore,
            durationSec: this.elapsedSec(),
            items: this.attempts().map((a) => ({
                index: a.sentence.index,
                speaker: a.sentence.speaker,
                vietnamese: a.sentence.vietnamese,
                userEnglish: a.english,
                score: a.grade?.score ?? null,
                feedback: a.grade?.feedback ?? null,
                suggestion: a.grade?.suggestion ?? null,
                skipped: a.skipped
            }))
        }).subscribe({
            next: () => this.savedToHistory.set(true),
            error: () => console.warn('Không lưu được lịch sử luyện tập.')
        });
    }

    protected restart(): void {
        this.stopTimer();
        this.step.set('setup');
        this.exercise.set(null);
        this.attempts.set([]);
        this.overall.set(null);
        this.savedToHistory.set(false);
        this.currentIndex.set(0);
        this.elapsedSec.set(0);
        this.answerControl.reset('');
        this.errorMessage.set(null);
    }

    // ── Đồng hồ ─────────────────────────────────────────────────────────

    private startTimer(): void {
        if (!isPlatformBrowser(this.platformId)) return;
        this.stopTimer();
        this.elapsedSec.set(0);
        this.timerId = setInterval(() => this.elapsedSec.update((s) => s + 1), 1000);
    }

    private stopTimer(): void {
        if (this.timerId) {
            clearInterval(this.timerId);
            this.timerId = null;
        }
    }

    // ── Tiện ích hiển thị ───────────────────────────────────────────────

    protected scoreClass(score: number): string {
        if (score >= 8) return 'score-good';
        if (score >= 5) return 'score-mid';
        return 'score-low';
    }

    protected statusLabel(score: number): string {
        if (score >= 8) return '✓ Tốt lắm!';
        if (score >= 5) return '~ Khá ổn';
        return '✗ Chưa đạt';
    }

    private toMessage(err: unknown, fallback: string): string {
        if (err instanceof HttpErrorResponse && typeof err.error === 'string' && err.error.trim()) {
            return err.error;
        }
        return fallback;
    }
}
