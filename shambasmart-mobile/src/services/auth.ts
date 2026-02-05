// Authentication service for ShambaSmart Mobile
// Handles Google Sign-In integration with Supabase

import {
  GoogleSignin,
  statusCodes,
} from '@react-native-google-signin/google-signin';
import { supabase } from '../lib/supabase';

/**
 * Configure Google Sign-In
 * Call this once at app startup (in auth store initialize)
 */
export const configureGoogleSignIn = () => {
  GoogleSignin.configure({
    webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
    offlineAccess: true,
  });
};

/**
 * Sign in with Google
 * Gets Google ID token and exchanges it with Supabase
 * @returns User and session from Supabase
 * @throws Error with user-friendly message on failure
 */
export const signInWithGoogle = async () => {
  try {
    // Ensure Google Play Services is available
    await GoogleSignin.hasPlayServices();

    // Sign in with Google and get user info
    const userInfo = await GoogleSignin.signIn();

    if (userInfo.data?.idToken) {
      // Exchange Google ID token for Supabase session
      const { data, error } = await supabase.auth.signInWithIdToken({
        provider: 'google',
        token: userInfo.data.idToken,
      });

      if (error) throw error;
      return { user: data.user, session: data.session };
    }

    throw new Error('No ID token received from Google');
  } catch (error: unknown) {
    // Handle known Google Sign-In error codes
    if (error && typeof error === 'object' && 'code' in error) {
      const googleError = error as { code: string; message?: string };
      if (googleError.code === statusCodes.SIGN_IN_CANCELLED) {
        throw new Error('Sign in cancelled');
      } else if (googleError.code === statusCodes.IN_PROGRESS) {
        throw new Error('Sign in already in progress');
      } else if (googleError.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        throw new Error('Google Play Services not available');
      }
    }
    throw error;
  }
};

/**
 * Sign out from both Google and Supabase
 */
export const signOut = async () => {
  try {
    // Sign out from Google first
    await GoogleSignin.signOut();
    // Then sign out from Supabase
    await supabase.auth.signOut();
  } catch (error) {
    console.error('Sign out error:', error);
    throw error;
  }
};

/**
 * Get the current Supabase session
 * @returns Current session or null
 */
export const getCurrentSession = async () => {
  const {
    data: { session },
  } = await supabase.auth.getSession();
  return session;
};

/**
 * Get the current authenticated user
 * @returns Current user or null
 */
export const getCurrentUser = async () => {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
};
