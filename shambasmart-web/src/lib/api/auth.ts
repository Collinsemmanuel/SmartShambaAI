import { api } from './client';
import { supabase } from '../supabase';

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

// Supabase fallback functions for when backend is unavailable
async function loginWithFallback(email: string, password: string): Promise<LoginResponse> {
  try {
    // Try backend API first
    return await api.post<LoginResponse>('/auth/login', { email, password });
  } catch (error) {
    console.log('Backend API unavailable, using Supabase Auth directly');

    // Fall back to Supabase Auth
    const { data, error: supabaseError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (supabaseError) {
      throw new Error(supabaseError.message);
    }

    if (!data.user || !data.session) {
      throw new Error('Login failed - no user data returned');
    }

    // Get user profile from database
    const { data: profile } = await supabase
      .from('users')
      .select('*')
      .eq('id', data.user.id)
      .single();

    const user: User = {
      id: data.user.id,
      email: data.user.email || '',
      first_name: profile?.first_name || data.user.user_metadata?.first_name || 'User',
      last_name: profile?.last_name || data.user.user_metadata?.last_name,
      phone_number: profile?.phone_number,
      whatsapp_number: profile?.whatsapp_number,
      ward: profile?.ward,
      sub_county: profile?.sub_county,
      county: profile?.county || 'Nakuru',
      primary_crops: profile?.primary_crops,
      farm_size_acres: profile?.farm_size_acres,
      farming_experience_years: profile?.farming_experience_years,
      preferred_language: profile?.preferred_language || 'en',
      role: profile?.role || 'farmer',
      created_at: data.user.created_at,
    };

    return {
      user,
      token: data.session.access_token,
      session: data.session,
    };
  }
}

async function registerWithFallback(data: RegisterData): Promise<LoginResponse> {
  try {
    // Try backend API first
    return await api.post<LoginResponse>('/auth/register', data);
  } catch (error) {
    console.log('Backend API unavailable, using Supabase Auth directly');

    // Parse name into first_name and last_name
    const nameParts = data.name.split(' ');
    const firstName = nameParts[0];
    const lastName = nameParts.slice(1).join(' ') || undefined;

    // Get production URL for email redirect
    const siteUrl = typeof window !== 'undefined'
      ? window.location.origin
      : process.env.NEXT_PUBLIC_APP_URL || 'https://shambasmart-web.vercel.app';

    // Fall back to Supabase Auth
    const { data: authData, error: supabaseError } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: {
          first_name: firstName,
          last_name: lastName,
          phone_number: data.phone,
        },
        emailRedirectTo: `${siteUrl}/auth/confirm`,
      },
    });

    if (supabaseError) {
      throw new Error(supabaseError.message);
    }

    if (!authData.user) {
      throw new Error('Registration failed - no user data returned');
    }

    // Create user profile in database
    const { error: profileError } = await supabase
      .from('users')
      .upsert({
        id: authData.user.id,
        email: data.email,
        first_name: firstName,
        last_name: lastName,
        phone_number: data.phone,
        sub_county: data.location,
        county: 'Nakuru',
        primary_crops: data.primary_crops,
        role: 'farmer',
      });

    if (profileError) {
      console.error('Profile creation error:', profileError);
    }

    const user: User = {
      id: authData.user.id,
      email: authData.user.email || '',
      first_name: firstName,
      last_name: lastName,
      phone_number: data.phone,
      sub_county: data.location,
      county: 'Nakuru',
      primary_crops: data.primary_crops,
      role: 'farmer',
      created_at: authData.user.created_at,
    };

    return {
      user,
      token: authData.session?.access_token || '',
      session: authData.session,
    };
  }
}

async function logoutWithFallback(token: string): Promise<{ message: string }> {
  try {
    return await api.post<{ message: string }>('/auth/logout', {}, token);
  } catch (error) {
    console.log('Backend API unavailable, using Supabase Auth directly');
    await supabase.auth.signOut();
    return { message: 'Logged out successfully' };
  }
}

async function forgotPasswordWithFallback(email: string): Promise<{ message: string }> {
  try {
    return await api.post<{ message: string }>('/auth/forgot-password', { email });
  } catch (error) {
    console.log('Backend API unavailable, using Supabase Auth directly');

    // Get origin safely (works in both browser and SSR)
    const origin = typeof window !== 'undefined'
      ? window.location.origin
      : process.env.NEXT_PUBLIC_APP_URL || 'https://shambasmart-web.vercel.app';

    const { error: supabaseError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${origin}/auth/reset-password`,
    });

    if (supabaseError) {
      throw new Error(supabaseError.message);
    }

    return { message: 'Password reset email sent' };
  }
}

async function getProfileWithFallback(token: string): Promise<User> {
  try {
    return await api.get<User>('/users/me', token);
  } catch (error) {
    console.log('Backend API unavailable, fetching profile from Supabase');

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      throw new Error('Not authenticated');
    }

    const { data: profile } = await supabase
      .from('users')
      .select('*')
      .eq('id', user.id)
      .single();

    return {
      id: user.id,
      email: user.email || '',
      first_name: profile?.first_name || 'User',
      last_name: profile?.last_name,
      phone_number: profile?.phone_number,
      whatsapp_number: profile?.whatsapp_number,
      ward: profile?.ward,
      sub_county: profile?.sub_county,
      county: profile?.county || 'Nakuru',
      primary_crops: profile?.primary_crops,
      farm_size_acres: profile?.farm_size_acres,
      farming_experience_years: profile?.farming_experience_years,
      preferred_language: profile?.preferred_language || 'en',
      role: profile?.role || 'farmer',
      created_at: user.created_at,
    };
  }
}

export const authApi = {
  login: loginWithFallback,

  register: registerWithFallback,

  logout: logoutWithFallback,

  forgotPassword: forgotPasswordWithFallback,

  getProfile: getProfileWithFallback,

  updateProfile: (data: Partial<User>, token: string) =>
    api.patch<User>('/users/me', data, token),

  getProgress: (token: string) =>
    api.get<UserProgress>('/users/me/progress', token),
};
