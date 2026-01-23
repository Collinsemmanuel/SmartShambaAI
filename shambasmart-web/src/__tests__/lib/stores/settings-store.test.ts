import { describe, it, expect, beforeEach } from 'vitest';
import { useSettingsStore } from '@/lib/stores/settings-store';

describe('useSettingsStore', () => {
  beforeEach(() => {
    // Reset store state before each test
    useSettingsStore.setState({ language: 'en' });
  });

  describe('initial state', () => {
    it('should have English as the default language', () => {
      const state = useSettingsStore.getState();
      expect(state.language).toBe('en');
    });
  });

  describe('setLanguage', () => {
    it('should change language to Swahili', () => {
      useSettingsStore.getState().setLanguage('sw');

      expect(useSettingsStore.getState().language).toBe('sw');
    });

    it('should change language to English', () => {
      // First set to Swahili
      useSettingsStore.setState({ language: 'sw' });

      // Then change back to English
      useSettingsStore.getState().setLanguage('en');

      expect(useSettingsStore.getState().language).toBe('en');
    });

    it('should update language multiple times', () => {
      const { setLanguage } = useSettingsStore.getState();

      setLanguage('sw');
      expect(useSettingsStore.getState().language).toBe('sw');

      setLanguage('en');
      expect(useSettingsStore.getState().language).toBe('en');

      setLanguage('sw');
      expect(useSettingsStore.getState().language).toBe('sw');
    });
  });

  describe('store subscription', () => {
    it('should notify subscribers on language change', () => {
      const changes: string[] = [];

      const unsubscribe = useSettingsStore.subscribe((state) => {
        changes.push(state.language);
      });

      useSettingsStore.getState().setLanguage('sw');
      useSettingsStore.getState().setLanguage('en');

      expect(changes).toEqual(['sw', 'en']);

      unsubscribe();
    });

    it('should not notify after unsubscribe', () => {
      const changes: string[] = [];

      const unsubscribe = useSettingsStore.subscribe((state) => {
        changes.push(state.language);
      });

      useSettingsStore.getState().setLanguage('sw');
      unsubscribe();
      useSettingsStore.getState().setLanguage('en');

      expect(changes).toEqual(['sw']);
    });
  });

  describe('store selectors', () => {
    it('should allow selecting language from state', () => {
      useSettingsStore.setState({ language: 'sw' });

      const language = useSettingsStore.getState().language;
      expect(language).toBe('sw');
    });
  });
});
