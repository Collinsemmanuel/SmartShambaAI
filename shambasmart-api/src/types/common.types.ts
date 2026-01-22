export interface ServiceResult<T = unknown> {
  data: T | null;
  error: Error | null;
}

export interface ServiceResultWithExtra<T = unknown> extends ServiceResult<T> {
  [key: string]: unknown;
}

export interface PaginationParams {
  page: number;
  limit: number;
}

export interface SearchParams extends PaginationParams {
  search?: string;
}

export type UserRole = 'farmer' | 'admin' | 'extension_officer';
export type CourseLevel = 'beginner' | 'intermediate' | 'advanced';
export type QuestionType = 'multiple_choice' | 'true_false' | 'text';
export type Language = 'en' | 'sw' | 'ki';
