// Authentication store for ShambaSmart Mobile
// Manages auth state with Zustand and persists farmer data with AsyncStorage

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import {
  signInWithGoogle,
  signOut as authSignOut,
  configureGoogleSignIn,
} from '../services/auth';
import type { Farmer } from '../types/farmer';

interface AuthState {
  // State
  user: User | null;
  session: Session | null;
  farmer: Farmer | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isNewUser: boolean;

  // Actions
  initialize: () => Promise<void>;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  setFarmer: (farmer: Farmer | null) => void;
  setIsNewUser: (isNew: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, _get) => ({
      // Initial state
      user: null,
      session: null,
      farmer: null,
      isLoading: true,
      isAuthenticated: false,
      isNewUser: false,

      /**
       * Initialize auth state
       * - Configure Google Sign-In
       * - Check for existing session
       * - Listen for auth state changes
       */
      initialize: async () => {
        try {
          // Configure Google Sign-In SDK
          configureGoogleSignIn();

          // Check for existing Supabase session
          const {
            data: { session },
          } = await supabase.auth.getSession();

          if (session?.user) {
            set({
              user: session.user,
              session,
              isAuthenticated: true,
              isLoading: false,
            });
          } else {
            set({ isLoading: false });
          }

          // Listen for auth state changes (login, logout, token refresh)
          supabase.auth.onAuthStateChange((_event, session) => {
            set({
              user: session?.user ?? null,
              session: session ?? null,
              isAuthenticated: !!session,
            });
          });
        } catch (error) {
          console.error('Auth initialization error:', error);
          set({ isLoading: false });
        }
      },

      /**
       * Sign in with Google
       * Uses the auth service signInWithGoogle function
       */
      signIn: async () => {
        set({ isLoading: true });
        try {
          const { user, session } = await signInWithGoogle();
          set({
            user,
            session,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      /**
       * Sign out from both Google and Supabase
       * Clears all auth state and persisted farmer data
       */
      signOut: async () => {
        set({ isLoading: true });
        try {
          await authSignOut();
          set({
            user: null,
            session: null,
            farmer: null,
            isAuthenticated: false,
            isNewUser: false,
            isLoading: false,
          });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      /**
       * Set the farmer profile
       * Called after profile is loaded or created
       */
      setFarmer: (farmer) => set({ farmer }),

      /**
       * Set new user flag
       * Used to direct user to profile setup
       */
      setIsNewUser: (isNew) => set({ isNewUser: isNew }),
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => AsyncStorage),
      // Only persist farmer data, not session (Supabase handles session persistence)
      partialize: (state) => ({
        farmer: state.farmer,
      }),
    }
  )
);
