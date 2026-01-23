export const config = {
  apiUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api',
  googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '',
  appName: 'ShambaSmart',
  appDescription: 'Learn Smart Farming - Free courses for Nakuru farmers',
  defaultLanguage: 'en' as const,
  supportedLanguages: ['en', 'sw'] as const,
};

export type Language = typeof config.supportedLanguages[number];
