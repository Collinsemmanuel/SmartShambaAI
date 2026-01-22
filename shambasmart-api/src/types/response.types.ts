import { User, Enrollment, QuizAttempt, Course } from './database.types';

export interface ApiResponse<T = unknown> {
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

export interface AuthResponse {
  message: string;
  user?: User;
  session?: {
    access_token: string;
    refresh_token: string;
    expires_in: number;
    user: User;
  };
}

export interface EnrollmentResponse {
  message: string;
  enrollment: Enrollment;
}

export interface ProgressSummary {
  total_courses: number;
  completed_courses: number;
  in_progress: number;
  enrollments: Enrollment[];
}

export interface QuizResult {
  score: number;
  correct: number;
  total: number;
  passed: boolean;
  attempt: QuizAttempt;
}

export interface LinkTelegramResponse {
  message: string;
  link_code: string;
  expires_in: string;
}

export interface AnalyticsResponse {
  users: {
    total: number;
    active_30_days: number;
  };
  courses: {
    total: number;
    total_enrollments: number;
  };
  conversations: {
    total: number;
  };
  popular_courses: Course[];
}
