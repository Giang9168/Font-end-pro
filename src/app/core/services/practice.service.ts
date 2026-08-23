import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { API_ENDPOINTS } from '../constants/api-endpoints';
import {
    GradedItem,
    OverallGrade,
    PracticeExercise,
    PracticeFormat,
    PracticeSessionRecord,
    SavePracticeSessionRequest,
    SentenceGrade,
    SentencePattern
} from '../models/practice.models';

@Injectable({ providedIn: 'root' })
export class PracticeService {
    private readonly http = inject(HttpClient);

    /**
     * Bài chờ luyện lại — trang Kết quả đặt vào rồi điều hướng sang trang Luyện tập,
     * trang Luyện tập nhận lấy và bỏ qua bước sinh bài bằng AI.
     */
    readonly pendingRetry = signal<PracticeExercise | null>(null);

    getTopics(): Observable<string[]> {
        return this.http.get<string[]>(this.buildUrl(API_ENDPOINTS.practice.topics));
    }

    suggestPatterns(topic: string): Observable<SentencePattern[]> {
        return this.http.post<SentencePattern[]>(this.buildUrl(API_ENDPOINTS.practice.suggestPatterns), { topic });
    }

    generate(
        topic: string,
        format: PracticeFormat,
        sentenceCount: number,
        focusPattern: string | null
    ): Observable<PracticeExercise> {
        return this.http.post<PracticeExercise>(this.buildUrl(API_ENDPOINTS.practice.generate), {
            topic,
            format,
            sentenceCount,
            focusPattern
        });
    }

    gradeSentence(topic: string, vietnamese: string, userEnglish: string): Observable<SentenceGrade> {
        return this.http.post<SentenceGrade>(this.buildUrl(API_ENDPOINTS.practice.gradeSentence), {
            topic,
            vietnamese,
            userEnglish
        });
    }

    gradeOverall(topic: string, items: GradedItem[]): Observable<OverallGrade> {
        return this.http.post<OverallGrade>(this.buildUrl(API_ENDPOINTS.practice.gradeOverall), {
            topic,
            items
        });
    }

    saveSession(payload: SavePracticeSessionRequest): Observable<string> {
        return this.http.post<string>(this.buildUrl(API_ENDPOINTS.practice.history), payload);
    }

    getHistory(): Observable<PracticeSessionRecord[]> {
        return this.http.get<PracticeSessionRecord[]>(this.buildUrl(API_ENDPOINTS.practice.history));
    }

    private buildUrl(path: string): string {
        return `${environment.apiBaseUrl}${path}`;
    }
}
