import { api } from './client';

export interface User {
  id: string;
  email: string;
  first_name: string;
  last_name?: string;
  phone_number?: string;
  whatsapp_number?: string;
  ward?: string;
  sub_county?: string;
  county?: string;
  primary_crops?: string[];
  farm_size_acres?: number;
  farming_experience_years?: number;
  preferred_language?: 'en' | 'sw';
  role: string;
  created_at: string;
}

export interface LoginResponse {
  user: User;
  token: string;
  session?: unknown;
}

export interface RegisterData {
  email: string;
  password: string;
  name: string;
  phone: string;
  location?: string;
  primary_crops?: string[];
  experience_level?: string;
}

export interface EnrolledCourse {
  id: string;
  slug: string;
  title_en: string;
  title_sw: string;
  thumbnail_url?: string;
  category?: string;
  level?: string;
  progress: number;
  completed_lessons: number;
  total_lessons: number;
  enrolled_at: string;
  last_accessed?: string;
}

export interface UserProgress {
  enrolled_courses: EnrolledCourse[];
  total_enrolled: number;
  total_completed: number;
  certificates_earned: number;
  total_learning_hours: number;
}

export const authApi = {
  login: (email: string, password: string) =>
    api.post<LoginResponse>('/auth/login', { email, password }),

  register: (data: RegisterData) =>
    api.post<LoginResponse>('/auth/register', data),

  logout: (token: string) =>
    api.post<{ message: string }>('/auth/logout', {}, token),

  forgotPassword: (email: string) =>
    api.post<{ message: string }>('/auth/forgot-password', { email }),

  getProfile: (token: string) =>
    api.get<User>('/users/me', token),

  updateProfile: (data: Partial<User>, token: string) =>
    api.patch<User>('/users/me', data, token),

  getProgress: (token: string) =>
    api.get<UserProgress>('/users/me/progress', token),
};
