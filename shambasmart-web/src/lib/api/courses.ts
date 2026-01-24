import { api } from './client';
import { supabase } from '../supabase';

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

// Try backend API first, fall back to Supabase direct query
async function fetchCoursesWithFallback(): Promise<Course[]> {
  try {
    // Try backend API first
    const courses = await api.get<Course[]>('/courses');
    return courses;
  } catch (error) {
    console.log('Backend API unavailable, fetching directly from Supabase');

    // Fall back to direct Supabase query
    const { data, error: supabaseError } = await supabase
      .from('courses')
      .select(`
        *,
        modules:modules(count)
      `)
      .eq('status', 'published')
      .order('created_at', { ascending: false });

    if (supabaseError) {
      console.error('Supabase error:', supabaseError);
      throw new Error(supabaseError.message);
    }

    return data || [];
  }
}

async function fetchCourseBySlugWithFallback(slug: string): Promise<Course> {
  try {
    // Try backend API first
    return await api.get<Course>(`/courses/${slug}`);
  } catch (error) {
    console.log('Backend API unavailable, fetching directly from Supabase');

    // Fall back to direct Supabase query
    const { data: course, error: courseError } = await supabase
      .from('courses')
      .select('*')
      .eq('slug', slug)
      .single();

    if (courseError) {
      throw new Error(courseError.message);
    }

    // Fetch modules and lessons
    const { data: modules } = await supabase
      .from('modules')
      .select(`
        *,
        lessons:lessons(*)
      `)
      .eq('course_id', course.id)
      .order('order_index');

    return {
      ...course,
      modules: modules || []
    };
  }
}

async function fetchFeaturedCoursesWithFallback(): Promise<{ featured: Course[]; count: number }> {
  try {
    return await api.get<{ featured: Course[]; count: number }>('/courses/featured');
  } catch (error) {
    console.log('Backend API unavailable, fetching featured from Supabase');

    const { data, error: supabaseError } = await supabase
      .from('courses')
      .select(`
        *,
        modules:modules(count)
      `)
      .eq('status', 'published')
      .contains('tags', ['featured'])
      .order('created_at', { ascending: false })
      .limit(6);

    if (supabaseError) {
      // If featured tag query fails, get any courses
      const { data: allCourses } = await supabase
        .from('courses')
        .select(`
          *,
          modules:modules(count)
        `)
        .eq('status', 'published')
        .order('enrollment_count', { ascending: false })
        .limit(6);

      return {
        featured: allCourses || [],
        count: allCourses?.length || 0
      };
    }

    return {
      featured: data || [],
      count: data?.length || 0
    };
  }
}

export const coursesApi = {
  getAll: () => fetchCoursesWithFallback(),

  getFeatured: () => fetchFeaturedCoursesWithFallback(),

  getBySlug: (slug: string) => fetchCourseBySlugWithFallback(slug),

  getByCategory: async (category: string) => {
    try {
      return await api.get<{ category: string; courses: Course[]; count: number }>(`/courses/category/${category}`);
    } catch (error) {
      const { data } = await supabase
        .from('courses')
        .select('*')
        .eq('status', 'published')
        .contains('tags', [category]);

      return {
        category,
        courses: data || [],
        count: data?.length || 0
      };
    }
  },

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
