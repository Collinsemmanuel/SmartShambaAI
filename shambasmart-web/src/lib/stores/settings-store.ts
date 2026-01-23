'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Language } from '../config';

interface SettingsState {
  language: Language;
  setLanguage: (lang: Language) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      language: 'en',
      setLanguage: (language: Language) => set({ language }),
    }),
    {
      name: 'shambasmart-settings',
    }
  )
);
