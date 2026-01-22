export interface ServiceResult<T = any> {
  data: T | null;
  error: any;
}

export interface ServiceResultWithExtra<T = any> extends ServiceResult<T> {
  [key: string]: any;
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
