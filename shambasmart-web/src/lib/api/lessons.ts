import { api } from './client';

export interface Lesson {
  id: string;
  module_id: string;
  order_index: number;
  title_en: string;
  title_sw?: string;
  content_type: string;
  content_en?: string;
  content_sw?: string;
  video_url?: string;
  estimated_minutes?: number;
  whatsapp_content_en?: string;
  is_completed?: boolean;
  course_progress?: number;
  prev_lesson?: { id: string } | null;
  next_lesson?: { id: string } | null;
}

export interface Quiz {
  id: string;
  lesson_id: string;
  passing_score: number;
  max_attempts: number;
  questions: QuizQuestion[];
}

export interface QuizQuestion {
  id: string;
  quiz_id: string;
  order_index: number;
  question_en: string;
  question_sw?: string;
  options: string[];
  correct_answer_index: number;
  explanation_en?: string;
}

export interface QuizResult {
  score: number;
  passed: boolean;
  total_questions: number;
  correct_answers: number;
}

export const lessonsApi = {
  getById: (id: string, token: string) =>
    api.get<Lesson>(`/lessons/${id}`, token),

  complete: (id: string, token: string) =>
    api.post<{ message: string }>(`/lessons/${id}/complete`, {}, token),

  getQuiz: (id: string, token: string) =>
    api.get<Quiz>(`/lessons/${id}/quiz`, token),

  submitQuiz: (id: string, answers: Record<string, number>, token: string) =>
    api.post<QuizResult>(`/lessons/${id}/quiz/submit`, { answers }, token),
};
