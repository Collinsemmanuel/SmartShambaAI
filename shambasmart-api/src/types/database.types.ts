export interface User {
  id: string;
  email: string;
  name: string;
  phone: string;
  ward?: string;
  sub_county?: string;
  language: string;
  role: string;
  telegram_id?: string;
  telegram_link_code?: string;
  telegram_link_expires?: string;
  created_at: string;
  updated_at: string;
  last_active: string;
}

export interface Course {
  id: string;
  title: string;
  slug: string;
  description: string;
  level: string;
  duration_weeks: number;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export interface CourseModule {
  id: string;
  course_id: string;
  title: string;
  description: string;
  order_index: number;
  created_at: string;
}

export interface Lesson {
  id: string;
  module_id: string;
  title: string;
  content: string;
  video_url?: string;
  order_index: number;
  created_at: string;
}

export interface Enrollment {
  id: string;
  user_id: string;
  course_id: string;
  progress_percentage: number;
  completed_at?: string;
  created_at: string;
}

export interface LessonProgress {
  id: string;
  user_id: string;
  lesson_id: string;
  completed: boolean;
  completed_at?: string;
  created_at: string;
}

export interface Conversation {
  id: string;
  user_id: string;
  messages: Record<string, unknown>;
  context?: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface Quiz {
  id: string;
  lesson_id: string;
  title: string;
  passing_score: number;
  created_at: string;
}

export interface QuizQuestion {
  id: string;
  quiz_id: string;
  question: string;
  options: string[];
  correct_answer: string;
  type: string;
  order_index: number;
}

export interface QuizAttempt {
  id: string;
  user_id: string;
  quiz_id: string;
  answers: Record<string, string>;
  score: number;
  completed_at: string;
  created_at: string;
}
