import { supabase } from '../config/supabase';
import { ServiceResult, ServiceResultWithExtra, User } from '../types';

export class AuthService {
  static async register(email: string, password: string, userData: Partial<User>): Promise<ServiceResult> {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { 
        data: userData,
        emailRedirectTo: `${process.env.API_URL || 'http://localhost:3001'}/api/auth/confirm`
      }
    });
    return { data, error };
  }

  static async login(email: string, password: string): Promise<ServiceResult> {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });
    return { data, error };
  }

  static async logout(): Promise<ServiceResult> {
    const { error } = await supabase.auth.signOut();
    return { data: null, error };
  }

  static async forgotPassword(email: string): Promise<ServiceResult> {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${process.env.API_URL || 'http://localhost:3001'}/api/auth/reset`
    });
    return { data: null, error };
  }

  static async linkTelegram(email: string, telegramId: string): Promise<ServiceResultWithExtra> {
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
