import { api } from './client';

export interface Course {
  id: string;
  slug: string;
  title_en: string;
  title_sw?: string;
  description_en?: string;
  description_sw?: string;
  thumbnail_url?: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  category?: string;
  estimated_hours?: number;
  duration_hours?: number;
  status: string;
  tags?: string[];
  target_crops?: string[];
  enrollment_count?: number;
  modules?: Module[];
  lessons?: Lesson[];
  is_enrolled?: boolean;
  progress?: number;
  completed_lessons?: number;
}

export interface Module {
  id: string;
  course_id: string;
  order_index: number;
  title_en: string;
  title_sw?: string;
  description_en?: string;
  lessons?: Lesson[];
}

export interface Lesson {
  id: string;
  module_id: string;
  order_index: number;
  title_en: string;
  title_sw?: string;
  content_type: string;
  content_en?: string;
  video_url?: string;
  estimated_minutes?: number;
}

export interface CourseRecommendation {
  course: Course;
  match_score: number;
  reasons: string[];
}

export const coursesApi = {
  getAll: () => api.get<Course[]>('/courses'),

  getFeatured: () => api.get<{ featured: Course[]; count: number }>('/courses/featured'),

  getBySlug: (slug: string) => api.get<Course>(`/courses/${slug}`),

  getByCategory: (category: string) =>
    api.get<{ category: string; courses: Course[]; count: number }>(`/courses/category/${category}`),

  getRecommendations: (token: string, limit = 5) =>
    api.get<{ recommendations: CourseRecommendation[]; user_id: string }>(
      `/courses/recommendations?limit=${limit}`,
      token
    ),

  getNextInPath: (slug: string, token: string) =>
    api.get<{ next_course: Course | null; current_course: string }>(
      `/courses/${slug}/next`,
      token
    ),

  enroll: (slug: string, token: string) =>
    api.post<{ message: string; enrollment: unknown }>(`/courses/${slug}/enroll`, {}, token),
};
