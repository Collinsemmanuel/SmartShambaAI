import { supabase } from '../config/supabase';

export class BotService {
  static async getUserContext(telegramId: string) {
    const { data, error } = await supabase
      .from('users')
      .select(`
        *,
        enrollments:enrollments(
          course:courses(title, slug)
        )
      `)
      .eq('telegram_id', telegramId)
      .single();

    return { data, error };
  }

  static async enrollUser(telegramId: string, courseSlug: string) {
    // Get user
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('id')
      .eq('telegram_id', telegramId)
      .single();

    if (userError) return { data: null, error: userError };

    // Get course
    const { data: course, error: courseError } = await supabase
      .from('courses')
      .select('id, title')
      .eq('slug', courseSlug)
      .single();

    if (courseError) return { data: null, error: courseError };

    // Create enrollment
    const { data, error } = await supabase
      .from('enrollments')
      .insert({
        user_id: user.id,
        course_id: course.id
      })
      .select()
      .single();

    return { data, error, courseTitle: course.title };
  }

  static async getUserProgress(telegramId: string) {
    const { data, error } = await supabase
      .from('users')
      .select(`
        name,
        enrollments:enrollments(
          course:courses(title),
          progress_percentage,
          completed_at
        )
      `)
      .eq('telegram_id', telegramId)
      .single();

    return { data, error };
  }

  static async completeLesson(telegramId: string, lessonId: string) {
    // Get user
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('id')
      .eq('telegram_id', telegramId)
      .single();

    if (userError) return { data: null, error: userError };

    // Record lesson progress
    const { data, error } = await supabase
      .from('lesson_progress')
      .upsert({
        user_id: user.id,
        lesson_id: lessonId,
        completed: true,
        completed_at: new Date().toISOString()
      })
      .select(`
        *,
        lesson:lessons(
          title,
          module:course_modules(
            course:courses(title)
          )
        )
      `)
      .single();

    return { data, error };
  }
}
