import { supabase } from '../config/supabase';

export class CourseService {
  static async getAllCourses() {
    const { data, error } = await supabase
      .from('courses')
      .select(`
        *,
        modules:course_modules(count)
      `)
      .eq('published', true);
    return { data, error };
  }

  static async getCourseBySlug(slug: string) {
    const { data, error } = await supabase
      .from('courses')
      .select(`
        *,
        modules:course_modules(
          *,
          lessons:lessons(*)
        )
      `)
      .eq('slug', slug)
      .single();
    return { data, error };
  }

  static async getCourseContent(slug: string, userId: string) {
    // Check enrollment first
    const { data: course } = await this.getCourseBySlug(slug);
    if (!course) return { data: null, error: { message: 'Course not found' } };

    const { data: enrollment } = await supabase
      .from('enrollments')
      .select('id')
      .eq('user_id', userId)
      .eq('course_id', course.id)
      .single();

    if (!enrollment) {
      return { data: null, error: { message: 'Not enrolled in course' } };
    }

    return { data: course, error: null };
  }

  static async enrollUser(courseSlug: string, userId: string) {
    // Get course
    const { data: course, error: courseError } = await supabase
      .from('courses')
      .select('id')
      .eq('slug', courseSlug)
      .single();

    if (courseError) return { data: null, error: courseError };

    // Check existing enrollment
    const { data: existing } = await supabase
      .from('enrollments')
      .select('id')
      .eq('user_id', userId)
      .eq('course_id', course.id)
      .single();

    if (existing) {
      return { data: null, error: { message: 'Already enrolled' } };
    }

    // Create enrollment
    const { data, error } = await supabase
      .from('enrollments')
      .insert({
        user_id: userId,
        course_id: course.id
      })
      .select()
      .single();

    return { data, error };
  }
}
