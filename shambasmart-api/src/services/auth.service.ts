import { supabase } from '../config/supabase';

export class AuthService {
  static async register(email: string, password: string, userData: any) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: userData }
    });
    return { data, error };
  }

  static async login(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });
    return { data, error };
  }

  static async logout() {
    const { error } = await supabase.auth.signOut();
    return { error };
  }

  static async forgotPassword(email: string) {
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    return { error };
  }

  static async linkTelegram(email: string, telegramId: string) {
    const linkCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    
    const { data, error } = await supabase
      .from('users')
      .update({ 
        telegram_id: telegramId,
        telegram_link_code: linkCode,
        telegram_link_expires: new Date(Date.now() + 10 * 60 * 1000).toISOString()
      })
      .eq('email', email)
      .select()
      .single();

    return { data, error, linkCode };
  }
}
