export interface ApiResponse<T = any> {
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
  user?: any;
  session?: any;
}

export interface EnrollmentResponse {
  message: string;
  enrollment: any;
}

export interface ProgressSummary {
  total_courses: number;
  completed_courses: number;
  in_progress: number;
  enrollments: any[];
}

export interface QuizResult {
  score: number;
  correct: number;
  total: number;
  passed: boolean;
  attempt: any;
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
  popular_courses: any[];
}
