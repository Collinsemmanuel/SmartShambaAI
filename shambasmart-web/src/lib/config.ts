export const config = {
  apiUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api',
  appName: 'ShambaSmart',
  appDescription: 'Learn Smart Farming - Free courses for Nakuru farmers',
  defaultLanguage: 'en' as const,
  supportedLanguages: ['en', 'sw'] as const,
};

export type Language = typeof config.supportedLanguages[number];
