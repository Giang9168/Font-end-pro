export type PracticeFormat = 'DIALOGUE' | 'PASSAGE';

export interface PracticeSentence {
    index: number;
    speaker: string | null;
    vietnamese: string;
}

export interface PracticeExercise {
    title: string;
    topic: string;
    format: PracticeFormat;
    /** Mẫu câu trọng tâm — null nếu luyện tự do. */
    focusPattern: string | null;
    sentences: PracticeSentence[];
}

/** Một mẫu câu AI gợi ý theo chủ đề. */
export interface SentencePattern {
    pattern: string;
    meaning: string;
    example: string;
}

export interface SentenceGrade {
    score: number;
    feedback: string;
    issues: string[];
    suggestion: string;
    /** Cấu trúc đáng luyện thêm, được AI rút ra từ câu vừa chấm. */
    recommendedPattern: string | null;
}

export interface GradedItem {
    vietnamese: string;
    userEnglish: string;
    score: number;
}

export interface OverallGrade {
    overallScore: number;
    summary: string;
    strengths: string[];
    weaknesses: string[];
    advice: string;
}

/** Trạng thái một câu trong phiên luyện — chỉ sống ở frontend. */
export interface SentenceAttempt {
    sentence: PracticeSentence;
    english: string;
    grade: SentenceGrade | null;
    skipped: boolean;
}

/** Một câu trong bài đã lưu vào lịch sử. */
export interface PracticeDetailItem {
    index: number;
    speaker: string | null;
    vietnamese: string;
    userEnglish: string;
    score: number | null;
    feedback: string | null;
    suggestion: string | null;
    skipped: boolean;
}

export interface SavePracticeSessionRequest {
    topic: string;
    format: PracticeFormat;
    title: string;
    overallScore: number;
    durationSec: number;
    items: PracticeDetailItem[];
}

/** Một dòng lịch sử luyện tập — kèm chi tiết để xem lại/luyện lại. */
export interface PracticeSessionRecord {
    id: string;
    topic: string;
    format: PracticeFormat;
    title: string;
    overallScore: number;
    sentenceCount: number;
    gradedCount: number;
    durationSec: number;
    createdAt: string;
    items: PracticeDetailItem[];
}
