import { supabase } from '../config/supabase';

export class UserService {
  static async getUserProfile(userId: string) {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();
    return { data, error };
  }

  static async updateUserProfile(userId: string, updates: any) {
    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', userId)
      .select()
      .single();
    return { data, error };
  }

  static async getUserConversations(userId: string, page: number, limit: number) {
    const offset = (page - 1) * limit;
    
    const { data, error, count } = await supabase
      .from('conversations')
      .select('*', { count: 'exact' })
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    return { data, error, count };
  }

  static async getUserProgress(userId: string) {
    const { data, error } = await supabase
      .from('enrollments')
      .select(`
        *,
        course:courses(title, slug),
        lesson_progress:lesson_progress(
          completed,
          lesson:lessons(title)
        )
      `)
      .eq('user_id', userId);

    return { data, error };
  }
}
